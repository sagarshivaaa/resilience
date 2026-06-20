from typing import Optional

from pydantic import BaseModel


class SuccessStory(BaseModel):
    id: int
    name: str
    headline: str
    story: str
    image_url: Optional[str] = None

    class Config:
        from_attributes = True
