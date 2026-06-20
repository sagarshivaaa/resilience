from pydantic import BaseModel
from typing import Optional


class Intervention(BaseModel):
    id: int
    name: str
    category: str
    description: str
    duration_minutes: int
    instructions: str
    link: Optional[str] = None

    class Config:
        from_attributes = True
