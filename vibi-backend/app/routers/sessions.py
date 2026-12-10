from uuid import UUID

from fastapi import APIRouter, HTTPException, status

from app.routers.dependencies import CurrentUser, DbDependency
from app.schemas.focus_session import (
    CheckpointCreate,
    FocusSessionCreate,
    FocusSessionRead,
    InterruptionCreate,
)
from app.services.focus_sessions import (
    add_interruption,
    complete_session,
    get_active_session,
    start_session,
)

router = APIRouter(prefix="/sessions", tags=["focus sessions"])


@router.get("/active", response_model=FocusSessionRead | None)
def read_active_session(db: DbDependency, user: CurrentUser) -> FocusSessionRead | None:
    return get_active_session(db, user.id)


@router.post("", response_model=FocusSessionRead, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: FocusSessionCreate, db: DbDependency, user: CurrentUser
) -> FocusSessionRead:
    try:
        return start_session(db, user.id, payload)
    except LookupError as error:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(error)) from error
    except ValueError as error:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(error)) from error


@router.post("/{session_id}/interruptions", response_model=FocusSessionRead)
def create_interruption(
    session_id: UUID,
    payload: InterruptionCreate,
    db: DbDependency,
    user: CurrentUser,
) -> FocusSessionRead:
    session = add_interruption(db, user.id, session_id, payload.note)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Active session not found")
    return session


@router.post("/{session_id}/checkpoint", response_model=FocusSessionRead)
def create_checkpoint(
    session_id: UUID,
    payload: CheckpointCreate,
    db: DbDependency,
    user: CurrentUser,
) -> FocusSessionRead:
    session = complete_session(db, user.id, session_id, payload)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Active session not found")
    return session
