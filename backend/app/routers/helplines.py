from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.helpline import Helpline as HelplineModel
from app.schemas.helpline import Helpline

router = APIRouter(prefix="/helplines", tags=["helplines"])


@router.get("/", response_model=List[Helpline])
def list_helplines(region: str = "National", db: Session = Depends(get_db)):
    return (
        db.query(HelplineModel)
        .filter(or_(HelplineModel.region == region, HelplineModel.region == "National"))
        .all()
    )
