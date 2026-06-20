from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.intervention_log import InterventionLog as InterventionLogModel
from app.models.mood_checkin import MoodCheckIn as MoodCheckInModel
from app.models.profile import Profile as ProfileModel
from app.routers.auth import get_current_user
from app.schemas.resilience import ResilienceScore, TrendPoint

router = APIRouter(prefix="/resilience", tags=["resilience"])

_WINDOW_DAYS = 14


def _clamp(value: float, lo: int = 0, hi: int = 100) -> int:
    return max(lo, min(hi, int(round(value))))


def _streak(checkin_dates: set) -> int:
    """Consecutive-day streak counting back from today (or most recent day)."""
    if not checkin_dates:
        return 0
    today = datetime.utcnow().date()
    # Allow the streak to start from the most recent check-in if not today.
    start = today if today in checkin_dates else max(checkin_dates)
    streak = 0
    day = start
    while day in checkin_dates:
        streak += 1
        day = day - timedelta(days=1)
    return streak


def _avg_effectiveness(logs) -> float:
    deltas = [
        (log.mood_after - log.mood_before)
        for log in logs
        if log.mood_after is not None
    ]
    if not deltas:
        return 0.0
    return sum(deltas) / len(deltas)


def _score_for_window(checkins, logs, window_end) -> int:
    window_start = window_end - timedelta(days=_WINDOW_DAYS)
    recent = [
        c for c in checkins if window_start < c.created_at.date() <= window_end
    ]
    if recent:
        avg_mood = sum(c.mood_score for c in recent) / len(recent)
    else:
        avg_mood = 5.0  # neutral baseline

    base = (avg_mood / 10.0) * 70.0  # mood drives up to 70 points

    checkin_days = {c.created_at.date() for c in recent}
    streak_bonus = min(15, len(checkin_days) * 1.5)

    window_logs = [
        log for log in logs if window_start < log.started_at.date() <= window_end
    ]
    improvement_bonus = min(15.0, max(0.0, _avg_effectiveness(window_logs) * 5.0))

    return _clamp(base + streak_bonus + improvement_bonus)


@router.get("/me", response_model=ResilienceScore)
def my_resilience(
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    checkins = (
        db.query(MoodCheckInModel)
        .filter(MoodCheckInModel.profile_id == current_user.id)
        .all()
    )
    logs = (
        db.query(InterventionLogModel)
        .filter(InterventionLogModel.profile_id == current_user.id)
        .all()
    )

    today = datetime.utcnow().date()
    score = _score_for_window(checkins, logs, today)

    trend = []
    for offset in range(_WINDOW_DAYS - 1, -1, -1):
        day = today - timedelta(days=offset)
        trend.append(
            TrendPoint(date=day.isoformat(), score=_score_for_window(checkins, logs, day))
        )

    checkin_dates = {c.created_at.date() for c in checkins}
    streak = _streak(checkin_dates)

    return ResilienceScore(score=score, streak=streak, trend=trend)
