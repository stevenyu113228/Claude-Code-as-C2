from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List
import json

router = APIRouter()


class ConnectionManager:
    """WebSocket 連接管理器"""

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        """接受新連接"""
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        """斷開連接"""
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        """發送個人消息"""
        await websocket.send_text(message)

    async def broadcast(self, message: dict):
        """廣播消息給所有連接的客戶端"""
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                # 如果發送失敗，移除該連接
                self.disconnect(connection)


# 全局連接管理器
manager = ConnectionManager()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket 端點"""
    await manager.connect(websocket)
    try:
        while True:
            # 接收客戶端消息（保持連接）
            data = await websocket.receive_text()
            # 可以在這裡處理客戶端發來的消息
    except WebSocketDisconnect:
        manager.disconnect(websocket)


async def notify_device_update(device_data: dict):
    """通知設備更新"""
    await manager.broadcast({
        "type": "device_update",
        "data": device_data
    })


async def notify_command_created(command_data: dict):
    """通知指令創建"""
    print(f"[WebSocket] 發送 command_created 通知: {command_data}")
    await manager.broadcast({
        "type": "command_created",
        "data": command_data
    })
    print(f"[WebSocket] command_created 已廣播給 {len(manager.active_connections)} 個連接")


async def notify_result_received(result_data: dict):
    """通知收到執行結果"""
    await manager.broadcast({
        "type": "result_received",
        "data": result_data
    })
