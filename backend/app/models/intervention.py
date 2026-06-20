from sqlalchemy import Column, Integer, String, Text

from app.database import Base


class Intervention(Base):
    __tablename__ = "interventions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)  # mindfulness | exercise | social | academic_break | games
    description = Column(Text, nullable=False)
    duration_minutes = Column(Integer, nullable=False)  # 0 for games (no timer)
    instructions = Column(Text, nullable=False)  # For games, this is the URL
    link = Column(String, nullable=True)  # Optional external link (for games)
