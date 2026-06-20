import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.seed import run_seed


@pytest.fixture()
def db_session():
    """Fresh in-memory SQLite DB per test, pre-seeded with reference data.

    Isolated from backend/sql_app.db so tests never touch the live demo data
    the dev server is reading.
    """
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(autocommit=False, autoflush=False, bind=engine)()
    run_seed(session)
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.clear()


def signup_payload(username="student1", **overrides):
    payload = {
        "username": username,
        "password": "SuperSecret123",
        "display_name": "Test Student",
        "avatar": "avatar-1",
        "exam_target": "NEET",
        "region": "Maharashtra",
    }
    payload.update(overrides)
    return payload


@pytest.fixture()
def signed_up_client(client):
    """A TestClient already authenticated as a fresh profile (cookie set)."""
    resp = client.post("/api/v1/auth/signup", json=signup_payload())
    assert resp.status_code == 201
    return client
