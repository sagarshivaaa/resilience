from sqlalchemy import Column, Integer, String, Text

from app.database import Base


class SuccessStory(Base):
    __tablename__ = "success_stories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    headline = Column(String, nullable=False)
    story = Column(Text, nullable=False)
    image_url = Column(String, nullable=True)
