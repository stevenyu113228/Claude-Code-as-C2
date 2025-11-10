from sqlalchemy import Column, String, Integer, DateTime, Text, Boolean
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()


class Device(Base):
    """設備表 - 儲存所有被控端設備資訊"""
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, index=True, nullable=False)
    hostname = Column(String(255), nullable=True)
    ip_address = Column(String(45), nullable=True)  # IPv6 最長 45 字元
    last_seen = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    next_callback = Column(DateTime, nullable=True)
    status = Column(String(20), default="active")  # active, inactive, offline
    created_at = Column(DateTime, default=datetime.utcnow)


class Command(Base):
    """指令表 - 儲存待執行的指令"""
    __tablename__ = "commands"

    id = Column(Integer, primary_key=True, index=True)
    device_uuid = Column(String(36), index=True, nullable=False)
    prompt = Column(Text, nullable=False)  # 給 Claude Code 的 prompt
    status = Column(String(20), default="pending")  # pending, sent, completed, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    sent_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)


class Result(Base):
    """結果表 - 儲存指令執行結果"""
    __tablename__ = "results"

    id = Column(Integer, primary_key=True, index=True)
    command_id = Column(Integer, index=True, nullable=False)
    device_uuid = Column(String(36), index=True, nullable=False)
    result = Column(Text, nullable=True)  # 執行結果
    error = Column(Text, nullable=True)  # 錯誤訊息
    created_at = Column(DateTime, default=datetime.utcnow)
