from datetime import datetime

from pydantic import BaseModel


class ChatMessageCreate(BaseModel):
    content: str
    # no profile_id — comes from the auth dependency


class ChatMessage(BaseModel):
    id: int
    profile_id: int
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ChatResponse(BaseModel):
    user_message: ChatMessage
    assistant_message: ChatMessage
