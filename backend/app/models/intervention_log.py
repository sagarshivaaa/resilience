from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.database import Base


class InterventionLog(Base):
    __tablename__ = "intervention_logs"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("profiles.id"), nullable=False, index=True)
    intervention_id = Column(Integer, ForeignKey("interventions.id"), nullable=False)
    mood_checkin_id = Column(Integer, ForeignKey("mood_checkins.id"), nullable=True)
    mood_before = Column(Integer, nullable=False)
    mood_after = Column(Integer, nullable=True)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    profile = relationship("Profile", back_populates="intervention_logs")
    intervention = relationship("Intervention")
    mood_checkin = relationship("MoodCheckIn", back_populates="intervention_logs")
