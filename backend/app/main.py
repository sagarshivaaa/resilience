import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.limiter import limiter

# Import models so Base.metadata is fully populated before create_all runs.
import app.models  # noqa: F401
from app.routers import (
    auth,
    chat,
    checkins,
    helplines,
    intervention_logs,
    interventions,
    profiles,
    quotes,
    resilience,
    success_stories,
)
from app.seed import run_seed

logger = logging.getLogger("app.main")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="0.1.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# Rate limiting (slowapi)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# CORS — allow_credentials=True with an explicit origin list so the httpOnly
# cookie is sent cross-origin between the Vite dev server and the API.
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API = settings.API_V1_STR
app.include_router(auth.router, prefix=API)
app.include_router(profiles.router, prefix=API)
app.include_router(checkins.router, prefix=API)
app.include_router(interventions.router, prefix=API)
app.include_router(intervention_logs.router, prefix=API)
app.include_router(resilience.router, prefix=API)
app.include_router(helplines.router, prefix=API)
app.include_router(success_stories.router, prefix=API)
app.include_router(quotes.router, prefix=API)
app.include_router(chat.router, prefix=API)


@app.on_event("startup")
def on_startup() -> None:
    """Create tables + seed data at startup.

    Done here (not at import time) so `from app.main import app` succeeds for the
    boot check even when no live database is reachable. Failures are logged, not
    fatal at import.
    """
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:  # noqa: BLE001
        logger.error("Could not create tables (is the database running?): %s", exc)
        return

    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "message": f"Welcome to the {settings.PROJECT_NAME}!",
        "docs_url": "/docs",
        "api_v1_url": settings.API_V1_STR,
    }
