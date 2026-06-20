from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class InterventionLogCreate(BaseModel):
    intervention_id: int
    mood_checkin_id: Optional[int] = None
    mood_before: int
    # no profile_id — comes from the auth dependency


class InterventionLogRecheck(BaseModel):
    mood_after: int


class InterventionLog(BaseModel):
    id: int
    profile_id: int
    intervention_id: int
    mood_checkin_id: Optional[int] = None
    mood_before: int
    mood_after: Optional[int] = None
    started_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True
