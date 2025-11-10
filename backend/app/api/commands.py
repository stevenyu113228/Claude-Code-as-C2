from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Device, Command, Result
from ..schemas import CommandCreate, CommandResponse, DeviceResponse, ResultResponse
from .websocket import notify_command_created

router = APIRouter()


@router.post("/commands", response_model=List[CommandResponse])
async def create_command(command_data: CommandCreate, db: Session = Depends(get_db)):
    """
    Create command
    Supports sending the same command to multiple devices
    """
    created_commands = []

    for device_uuid in command_data.device_uuids:
        # Check if device exists
        device = db.query(Device).filter(Device.uuid == device_uuid).first()
        if not device:
            raise HTTPException(status_code=404, detail=f"Device {device_uuid} not found")

        # Create command
        command = Command(
            device_uuid=device_uuid,
            prompt=command_data.prompt,
            status="pending"
        )
        db.add(command)
        created_commands.append(command)

    db.commit()

    for cmd in created_commands:
        db.refresh(cmd)
        # Notify frontend of new command
        await notify_command_created({
            "id": cmd.id,
            "device_uuid": cmd.device_uuid,
            "prompt": cmd.prompt,
            "status": cmd.status,
            "created_at": cmd.created_at.isoformat()
        })

    return created_commands


@router.get("/commands", response_model=List[CommandResponse])
async def get_commands(
    device_uuid: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """
    Get command list
    Optional parameters: device_uuid, status
    """
    query = db.query(Command)

    if device_uuid:
        query = query.filter(Command.device_uuid == device_uuid)

    if status:
        query = query.filter(Command.status == status)

    commands = query.order_by(Command.created_at.desc()).all()
    return commands


@router.get("/commands/{command_id}", response_model=CommandResponse)
async def get_command(command_id: int, db: Session = Depends(get_db)):
    """Get single command"""
    command = db.query(Command).filter(Command.id == command_id).first()
    if not command:
        raise HTTPException(status_code=404, detail="Command not found")
    return command


@router.get("/devices", response_model=List[DeviceResponse])
async def get_devices(db: Session = Depends(get_db)):
    """Get all devices"""
    devices = db.query(Device).order_by(Device.last_seen.desc()).all()
    return devices


@router.get("/devices/{device_uuid}", response_model=DeviceResponse)
async def get_device(device_uuid: str, db: Session = Depends(get_db)):
    """Get single device information"""
    device = db.query(Device).filter(Device.uuid == device_uuid).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    return device


@router.get("/results", response_model=List[ResultResponse])
async def get_results(
    device_uuid: str = None,
    command_id: int = None,
    db: Session = Depends(get_db)
):
    """
    Get execution results list
    Optional parameters: device_uuid, command_id
    """
    query = db.query(Result)

    if device_uuid:
        query = query.filter(Result.device_uuid == device_uuid)

    if command_id:
        query = query.filter(Result.command_id == command_id)

    results = query.order_by(Result.created_at.desc()).all()
    return results


@router.get("/results/{result_id}", response_model=ResultResponse)
async def get_result(result_id: int, db: Session = Depends(get_db)):
    """Get single execution result"""
    result = db.query(Result).filter(Result.id == result_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
    return result


@router.delete("/commands/{command_id}")
async def delete_command(command_id: int, db: Session = Depends(get_db)):
    """Delete command"""
    command = db.query(Command).filter(Command.id == command_id).first()
    if not command:
        raise HTTPException(status_code=404, detail="Command not found")

    # Also delete related results
    db.query(Result).filter(Result.command_id == command_id).delete()
    db.delete(command)
    db.commit()

    return {"message": "Command deleted", "id": command_id}


@router.delete("/devices/{device_uuid}")
async def delete_device(device_uuid: str, db: Session = Depends(get_db)):
    """Delete device"""
    device = db.query(Device).filter(Device.uuid == device_uuid).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    # Also delete related commands and results
    commands = db.query(Command).filter(Command.device_uuid == device_uuid).all()
    for cmd in commands:
        db.query(Result).filter(Result.command_id == cmd.id).delete()
    db.query(Command).filter(Command.device_uuid == device_uuid).delete()

    db.delete(device)
    db.commit()

    return {"message": "Device deleted", "uuid": device_uuid}
