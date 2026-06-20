from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.config import settings
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from app.database import get_db
from app.limiter import limiter
from app.models.profile import Profile as ProfileModel
from app.schemas.auth import LoginRequest, SignupRequest
from app.schemas.profile import Profile

router = APIRouter(prefix="/auth", tags=["auth"])

COOKIE_NAME = "access_token"


def _set_auth_cookie(response: Response, profile_id: int) -> None:
    token = create_access_token(profile_id)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        max_age=settings.JWT_EXPIRE_MINUTES * 60,
        path="/",
    )


def get_current_user(
    request: Request, db: Session = Depends(get_db)
) -> ProfileModel:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="not authenticated")
    try:
        profile_id = decode_access_token(token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="invalid or expired session")
    profile = db.query(ProfileModel).filter(ProfileModel.id == profile_id).first()
    if profile is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="account no longer exists")
    return profile


@router.post("/signup", response_model=Profile, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, response: Response, db: Session = Depends(get_db)):
    existing = db.query(ProfileModel).filter(ProfileModel.username == payload.username).first()
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="username already taken")

    data = payload.model_dump(exclude={"password"})
    profile = ProfileModel(**data, password_hash=hash_password(payload.password))
    db.add(profile)
    db.commit()
    db.refresh(profile)

    _set_auth_cookie(response, profile.id)
    return profile


@router.post("/login", response_model=Profile)
@limiter.limit("10/minute")
def login(request: Request, payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    profile = db.query(ProfileModel).filter(ProfileModel.username == payload.username).first()
    if profile is None or not verify_password(payload.password, profile.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid username or password",
        )
    _set_auth_cookie(response, profile.id)
    return profile


@router.post("/logout")
def logout(response: Response):
    response.set_cookie(
        key=COOKIE_NAME,
        value="",
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        max_age=0,
        path="/",
    )
    return {"detail": "logged out"}


@router.get("/me", response_model=Profile)
def me(current_user: ProfileModel = Depends(get_current_user)):
    return current_user
