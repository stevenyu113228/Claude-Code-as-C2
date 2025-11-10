import uuid


def generate_device_uuid() -> str:
    """生成設備 UUID"""
    return str(uuid.uuid4())
