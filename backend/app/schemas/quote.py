from typing import Optional

from pydantic import BaseModel


class Quote(BaseModel):
    id: int
    text: str
    author: Optional[str] = None

    class Config:
        from_attributes = True
