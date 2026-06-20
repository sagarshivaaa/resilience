from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.profile import Profile as ProfileModel
from app.routers.auth import get_current_user
from app.schemas.profile import Profile, ProfileUpdate

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.put("/me", response_model=Profile)
def update_my_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: ProfileModel = Depends(get_current_user),
):
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(current_user, key, value)
    db.commit()
    db.refresh(current_user)
    return current_user
