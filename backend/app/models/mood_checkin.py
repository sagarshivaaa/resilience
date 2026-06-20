from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.database import Base


class MoodCheckIn(Base):
    __tablename__ = "mood_checkins"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("profiles.id"), nullable=False, index=True)
    mood_score = Column(Integer, nullable=False)
    note = Column(Text, nullable=True)
    stress_triggers = Column(Text, nullable=True)  # JSON-encoded string
    ai_summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="mood_checkins")
    intervention_logs = relationship("InterventionLog", back_populates="mood_checkin")
