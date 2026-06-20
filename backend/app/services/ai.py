"""Single entry point for all external AI (Claude) calls.

Never inline a Claude API call elsewhere — route everything through ask_gemini.
The import is lazy/guarded so the app still BOOTS even if the SDK or key is absent.
"""
import logging

from app.config import settings

logger = logging.getLogger("app.services.ai")


def ask_gemini(prompt: str, system_instruction: str) -> str:
    """Send a prompt to Claude and return the raw text response.

    Returns an empty string on any failure (missing key, SDK error, etc.) so
    callers can fall back gracefully — they must never rely on this raising.
    """
    if not settings.ANTHROPIC_API_KEY:
        logger.warning("ANTHROPIC_API_KEY not set — returning empty AI response")
        return ""

    try:
        from anthropic import Anthropic

        client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        message = client.messages.create(
            model="claude-opus-4-1-20250805",
            max_tokens=1024,
            system=system_instruction,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        return (getattr(message.content[0], "text", "") or "").strip()
    except Exception as exc:  # noqa: BLE001 - never let an AI error bubble up
        logger.exception("Claude call failed: %s", exc)
        return ""
