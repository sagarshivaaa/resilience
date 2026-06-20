from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.quote import Quote as QuoteModel
from app.schemas.quote import Quote

router = APIRouter(prefix="/quotes", tags=["quotes"])


@router.get("/", response_model=List[Quote])
def list_quotes(db: Session = Depends(get_db)):
    return db.query(QuoteModel).all()
