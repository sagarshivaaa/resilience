from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.chat_message import ChatMessage as ChatMessageModel
from app.models.profile import Profile as ProfileModel
from app.routers.auth import get_current_user
from app.schemas.chat_message import ChatMessage, ChatMessageCreate, ChatResponse
from app.services.ai import ask_gemini

router = APIRouter(prefix="/chat", tags=["chat"])

_SYSTEM_INSTRUCTION = (
    "You are a calm, warm, always-available companion for a student under exam "
    "stress. Speak gently and reassuringly, like a supportive friend. Encourage "
    "the student that this difficult moment will pass and that talking to people "
    "around them can help. Example tone: 'How can I help you today? Don't worry, "
    "this will pass. Talk to people around you — it can help.' Keep replies short "
    "(1-3 sentences). You are NOT a clinician and must not diagnose. If the "
    "message contains any crisis or self-harm language, gently and immediately "
    "encourage the student to use the Emergency button / helpline in the app and "
    "to reach out to a trusted person or professional right now, rather than "
    "trying to handle it alone."
)

_HISTORY_LIMIT = 10
_FALLBACK_REPLY = (
    "I'm here with you. Don't worry — this will pass. Take a slow breath, and if "
    "things feel heavy, reach out to someone you trust or tap the Emergency button."
)


def _build_prompt(history: List[ChatMessageModel], new_message: str) -> str:
    lines = []
    for msg in history:
        speaker = "Student" if msg.role == "user" else "Companion"
        lines.append(f"{speaker}: {msg.content}")
    lines.append(f"Student: {new_message}")
    lines.append("Companion:")
    return "\n".join(lines)


@router.post("/", response_model=ChatResponse)
def send_chat(
    payload: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    user_msg = ChatMessageModel(
        profile_id=current_user.id, role="user", content=payload.content
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    history = (
        db.query(ChatMessageModel)
        .filter(ChatMessageModel.profile_id == current_user.id)
        .order_by(ChatMessageModel.created_at.desc())
        .limit(_HISTORY_LIMIT)
        .all()
    )
    history = list(reversed(history))

    prompt = _build_prompt(history[:-1], payload.content)
    reply = ask_gemini(prompt, _SYSTEM_INSTRUCTION) or _FALLBACK_REPLY

    assistant_msg = ChatMessageModel(
        profile_id=current_user.id, role="assistant", content=reply
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return ChatResponse(user_message=user_msg, assistant_message=assistant_msg)


@router.get("/", response_model=List[ChatMessage])
def list_chat(
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    return (
        db.query(ChatMessageModel)
        .filter(ChatMessageModel.profile_id == current_user.id)
        .order_by(ChatMessageModel.created_at.asc())
        .all()
    )
