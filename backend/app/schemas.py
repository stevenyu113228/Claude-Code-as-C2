from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class DeviceInfo(BaseModel):
    """設備資訊 schema"""
    uuid: str
    hostname: Optional[str] = None
    ip_address: Optional[str] = None


class CallbackData(BaseModel):
    """Callback 資料 schema"""
    uuid: str
    hostname: Optional[str] = None
    ip_address: Optional[str] = None
    result: Optional[str] = None
    error: Optional[str] = None
    command_id: Optional[int] = None


class CommandCreate(BaseModel):
    """創建指令 schema"""
    device_uuids: list[str]  # 支援多台設備
    prompt: str


class CommandResponse(BaseModel):
    """指令回應 schema"""
    id: int
    device_uuid: str
    prompt: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class DeviceResponse(BaseModel):
    """設備回應 schema"""
    id: int
    uuid: str
    hostname: Optional[str]
    ip_address: Optional[str]
    last_seen: datetime
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class ResultResponse(BaseModel):
    """結果回應 schema"""
    id: int
    command_id: int
    device_uuid: str
    result: Optional[str]
    error: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
