import json
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.intervention import Intervention as InterventionModel
from app.models.intervention_log import InterventionLog as InterventionLogModel
from app.models.mood_checkin import MoodCheckIn as MoodCheckInModel
from app.models.profile import Profile as ProfileModel
from app.routers.auth import get_current_user
from app.schemas.mood_checkin import CheckInResponse, MoodCheckIn, MoodCheckInCreate
from app.services.ai import ask_gemini

router = APIRouter(prefix="/checkins", tags=["checkins"])

_SYSTEM_INSTRUCTION = (
    "You are a supportive wellness assistant for students preparing for "
    "high-stakes competitive exams. Given a short mood journal note, respond "
    'ONLY with strict JSON of the form '
    '{"stress_triggers": ["..."], "summary": "one empathetic sentence"}. '
    "stress_triggers is a short list of lowercase snake_case tags such as "
    "exam_anxiety, sleep_deprivation, comparison, family_pressure, burnout, "
    "self_doubt. Keep the summary to a single empathetic sentence. "
    "Do not include markdown fences or any text outside the JSON."
)


def _parse_ai_json(raw: str):
    """Defensively parse the AI JSON. Never raises — returns ([], '') on failure."""
    if not raw:
        return [], ""
    text = raw.strip()
    # Strip common markdown code fences if present.
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
    # Try to isolate the JSON object.
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start : end + 1]
    try:
        data = json.loads(text)
    except (json.JSONDecodeError, ValueError):
        return [], ""
    triggers = data.get("stress_triggers", [])
    if not isinstance(triggers, list):
        triggers = []
    triggers = [str(t) for t in triggers if isinstance(t, (str, int, float))]
    summary = data.get("summary", "")
    if not isinstance(summary, str):
        summary = ""
    return triggers, summary


def _rank_interventions(
    db: Session, profile_id: int, trigger_tags: List[str]
) -> List[InterventionModel]:
    """Rank interventions by this profile's historical category effectiveness."""
    interventions = db.query(InterventionModel).all()
    if not interventions:
        return []

    logs = (
        db.query(InterventionLogModel)
        .filter(
            InterventionLogModel.profile_id == profile_id,
            InterventionLogModel.mood_after.isnot(None),
        )
        .all()
    )

    intervention_category = {i.id: i.category for i in interventions}
    category_scores: dict = {}
    category_counts: dict = {}
    for log in logs:
        cat = intervention_category.get(log.intervention_id)
        if cat is None or log.mood_after is None:
            continue
        delta = log.mood_after - log.mood_before
        category_scores[cat] = category_scores.get(cat, 0) + delta
        category_counts[cat] = category_counts.get(cat, 0) + 1

    def avg_effectiveness(cat: str) -> float:
        if category_counts.get(cat):
            return category_scores[cat] / category_counts[cat]
        return 0.0

    ranked = sorted(
        interventions,
        key=lambda i: avg_effectiveness(i.category),
        reverse=True,
    )
    return ranked[:3]


@router.post("/", response_model=CheckInResponse)
def create_checkin(
    payload: MoodCheckInCreate,
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    triggers: List[str] = []
    summary = ""
    if payload.note and payload.note.strip():
        raw = ask_gemini(payload.note, _SYSTEM_INSTRUCTION)
        triggers, summary = _parse_ai_json(raw)

    if not summary:
        summary = "Thanks for checking in — taking a moment for yourself matters."

    checkin = MoodCheckInModel(
        profile_id=current_user.id,
        mood_score=payload.mood_score,
        note=payload.note,
        stress_triggers=json.dumps(triggers),
        ai_summary=summary,
    )
    db.add(checkin)
    db.commit()
    db.refresh(checkin)

    suggested = _rank_interventions(db, current_user.id, triggers)
    return CheckInResponse(checkin=checkin, suggested_interventions=suggested)


@router.get("/", response_model=List[MoodCheckIn])
def list_checkins(
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    return (
        db.query(MoodCheckInModel)
        .filter(MoodCheckInModel.profile_id == current_user.id)
        .order_by(MoodCheckInModel.created_at.asc())
        .all()
    )
