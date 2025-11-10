from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from ..database import get_db
from ..models import Device, Command, Result
from ..schemas import CallbackData
from .websocket import notify_device_update, notify_result_received

router = APIRouter()


@router.post("/callback")
async def callback(data: CallbackData, db: Session = Depends(get_db)):
    """
    Callback endpoint
    Receives device reports (information, execution results) and returns pending commands
    """

    # Find or create device
    device = db.query(Device).filter(Device.uuid == data.uuid).first()

    if not device:
        # First callback, create device record
        device = Device(
            uuid=data.uuid,
            hostname=data.hostname,
            ip_address=data.ip_address,
            last_seen=datetime.utcnow(),
            next_callback=datetime.utcnow() + timedelta(seconds=8),
            status="active"
        )
        db.add(device)
        db.commit()
        db.refresh(device)

        # Notify frontend of device update
        await notify_device_update({
            "id": device.id,
            "uuid": device.uuid,
            "hostname": device.hostname,
            "ip_address": device.ip_address,
            "last_seen": device.last_seen.isoformat(),
            "status": device.status,
            "created_at": device.created_at.isoformat()
        })

        return {
            "status": "registered",
            "message": "Device registered",
            "next_callback_seconds": 8,
            "command": None
        }
    else:
        # Update device information
        device.last_seen = datetime.utcnow()
        device.next_callback = datetime.utcnow() + timedelta(seconds=8)

        if data.hostname:
            device.hostname = data.hostname
        if data.ip_address:
            device.ip_address = data.ip_address

        # If there's execution result, save it
        if data.result or data.error:
            if data.command_id:
                result = Result(
                    command_id=data.command_id,
                    device_uuid=data.uuid,
                    result=data.result,
                    error=data.error
                )
                db.add(result)

                # Update command status
                command = db.query(Command).filter(Command.id == data.command_id).first()
                if command:
                    command.status = "completed" if data.result else "failed"
                    command.completed_at = datetime.utcnow()

        db.commit()

        # If there's a result, notify frontend
        if data.result or data.error:
            if data.command_id:
                db.refresh(result)
                await notify_result_received({
                    "id": result.id,
                    "command_id": result.command_id,
                    "device_uuid": result.device_uuid,
                    "result": result.result,
                    "error": result.error,
                    "created_at": result.created_at.isoformat()
                })

        # Check if there are pending commands
        pending_command = db.query(Command).filter(
            Command.device_uuid == data.uuid,
            Command.status == "pending"
        ).order_by(Command.created_at).first()

        if pending_command:
            # Update command status
            pending_command.status = "sent"
            pending_command.sent_at = datetime.utcnow()
            db.commit()

            # Generate prompt
            prompt = f"""You received a new task command:

**Command ID**: {pending_command.id}
**Command Content**:
{pending_command.prompt}

Please execute the above command, and report the result after completion using the following curl command:

```bash
curl -X POST http://localhost:8000/callback \\
  -H "Content-Type: application/json" \\
  -d '{{
    "uuid": "{data.uuid}",
    "command_id": {pending_command.id},
    "result": "<execution result>",
    "error": "<error message (if any)>"
  }}'
```

Then continue the regular callback 8 seconds later to check for new commands.
"""

            return {
                "status": "command_available",
                "command_id": pending_command.id,
                "prompt": prompt,
                "next_callback_seconds": 8
            }
        else:
            return {
                "status": "no_command",
                "message": "No pending commands",
                "next_callback_seconds": 8,
                "command": None
            }
