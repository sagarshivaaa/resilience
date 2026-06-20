from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.success_story import SuccessStory as SuccessStoryModel
from app.schemas.success_story import SuccessStory

router = APIRouter(prefix="/success-stories", tags=["success-stories"])


@router.get("/", response_model=List[SuccessStory])
def list_success_stories(db: Session = Depends(get_db)):
    return db.query(SuccessStoryModel).all()
