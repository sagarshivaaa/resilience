from sqlalchemy import Column, Integer, String

from app.database import Base


class Helpline(Base):
    __tablename__ = "helplines"

    id = Column(Integer, primary_key=True, index=True)
    region = Column(String, nullable=False, index=True)
    org_name = Column(String, nullable=False)
    phone_number = Column(String, nullable=False)
    description = Column(String, nullable=True)
