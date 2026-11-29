from fastapi import APIRouter, Depends, Request, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.audit import log_event
from app.core.database import get_db
from app.deps import require_roles, get_current_user
from app.models import Role, User
from app.schemas import UserOut

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(require_roles(Role.admin))]
)

@router.get("/users", response_model=list[UserOut])
def list_users(
    request: Request,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    log_event(
        db,
        "admin_list_users",
        request=request,
        user_id=current.id,
        email=current.email
    )
    return db.scalars(select(User).order_by(User.id)).all()

class RoleUpdate(BaseModel):
    role : Role

@router.patch("/users/{user_id}/role", response_model=UserOut)
def change_role(
    user_id: int,
    payload: RoleUpdate,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_user)
):
    if user_id == admin.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="You cannot change your own role")

    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="User not found")

    old_role = target.role
    target.role = payload.role
    db.commit()
    db.refresh(target)

    log_event(
        db,
        "role-change",
        request=request,
        user_id=admin.id,
        email=admin.email,
        success=True,
        detail=f"user {target.role}: {old_role.value} -> {payload.role.value}"
    )

    return target