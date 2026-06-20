from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.intervention import Intervention as InterventionModel
from app.models.intervention_log import InterventionLog as InterventionLogModel
from app.models.mood_checkin import MoodCheckIn as MoodCheckInModel
from app.models.profile import Profile as ProfileModel
from app.routers.auth import get_current_user
from app.schemas.intervention_log import (
    InterventionLog,
    InterventionLogCreate,
    InterventionLogRecheck,
)

router = APIRouter(prefix="/intervention-logs", tags=["intervention-logs"])


@router.post("/", response_model=InterventionLog, status_code=status.HTTP_201_CREATED)
def create_intervention_log(
    payload: InterventionLogCreate,
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    intervention = (
        db.query(InterventionModel)
        .filter(InterventionModel.id == payload.intervention_id)
        .first()
    )
    if intervention is None:
        raise HTTPException(status_code=404, detail="intervention not found")

    if payload.mood_checkin_id is not None:
        checkin = (
            db.query(MoodCheckInModel)
            .filter(
                MoodCheckInModel.id == payload.mood_checkin_id,
                MoodCheckInModel.profile_id == current_user.id,
            )
            .first()
        )
        if checkin is None:
            raise HTTPException(status_code=404, detail="check-in not found")

    log = InterventionLogModel(
        profile_id=current_user.id,
        intervention_id=payload.intervention_id,
        mood_checkin_id=payload.mood_checkin_id,
        mood_before=payload.mood_before,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


@router.put("/{log_id}/recheck", response_model=InterventionLog)
def recheck_intervention_log(
    log_id: int,
    payload: InterventionLogRecheck,
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    log = (
        db.query(InterventionLogModel)
        .filter(InterventionLogModel.id == log_id)
        .first()
    )
    # 404 (not 403) if it belongs to someone else — never trust the path id alone.
    if log is None or log.profile_id != current_user.id:
        raise HTTPException(status_code=404, detail="intervention log not found")

    log.mood_after = payload.mood_after
    log.completed_at = datetime.utcnow()
    db.commit()
    db.refresh(log)
    return log


@router.get("/", response_model=List[InterventionLog])
def list_intervention_logs(
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    return (
        db.query(InterventionLogModel)
        .filter(InterventionLogModel.profile_id == current_user.id)
        .order_by(InterventionLogModel.started_at.asc())
        .all()
    )
