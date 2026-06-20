from typing import Optional

from pydantic import BaseModel


class Helpline(BaseModel):
    id: int
    region: str
    org_name: str
    phone_number: str
    description: Optional[str] = None

    class Config:
        from_attributes = True
