from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.schemas.intervention import Intervention


class MoodCheckInCreate(BaseModel):
    mood_score: int
    note: Optional[str] = None
    # no profile_id — identity comes from the auth dependency


class MoodCheckIn(BaseModel):
    id: int
    profile_id: int
    mood_score: int
    note: Optional[str] = None
    stress_triggers: Optional[str] = None  # JSON-encoded string
    ai_summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class CheckInResponse(BaseModel):
    checkin: MoodCheckIn
    suggested_interventions: List[Intervention]
