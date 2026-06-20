from typing import Optional

from pydantic import BaseModel, field_validator


class SignupRequest(BaseModel):
    username: str
    password: str
    display_name: str
    avatar: str
    age: Optional[int] = None
    exam_target: str
    region: str
    phone_number: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("password must be at least 8 characters")
        return v

    @field_validator("username")
    @classmethod
    def username_not_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("username is required")
        return v.strip()


class LoginRequest(BaseModel):
    username: str
    password: str
