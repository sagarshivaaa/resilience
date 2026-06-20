from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.intervention import Intervention as InterventionModel
from app.schemas.intervention import Intervention

router = APIRouter(prefix="/interventions", tags=["interventions"])


@router.get("/", response_model=List[Intervention])
def list_interventions(db: Session = Depends(get_db)):
    return db.query(InterventionModel).all()
