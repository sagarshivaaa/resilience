from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ProfileBase(BaseModel):
    display_name: str
    avatar: str
    age: Optional[int] = None
    exam_target: str
    region: str
    phone_number: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None


class ProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    avatar: Optional[str] = None
    age: Optional[int] = None
    exam_target: Optional[str] = None
    region: Optional[str] = None
    phone_number: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None


class Profile(ProfileBase):
    # NOTE: password_hash is deliberately NOT a field here, so it can never be
    # serialized out of any endpoint that uses this response schema.
    id: int
    username: str
    created_at: datetime

    class Config:
        from_attributes = True
