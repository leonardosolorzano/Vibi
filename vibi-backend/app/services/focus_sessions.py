from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import FocusSession
from app.schemas.focus_session import CheckpointCreate, CheckpointUpdate, FocusSessionCreate
from app.services.projects import get_project


def start_session(db: Session, user_id: UUID, data: FocusSessionCreate) -> FocusSession:
    project = get_project(db, user_id, data.project_id)
    if project is None:
        raise LookupError("Project not found")
    active = db.scalar(
        select(FocusSession).where(
            FocusSession.user_id == user_id,
            FocusSession.status == "active",
        )
    )
    if active is not None:
        raise ValueError("An active focus session already exists")
    session = FocusSession(
        user_id=user_id,
        project_id=project.id,
        intention=data.intention.strip(),
        planned_minutes=data.planned_minutes,
        started_at=datetime.now(timezone.utc),
        status="active",
        interruption_notes=[],
        context_links=[],
    )
    db.add(session)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        constraint = getattr(getattr(error.orig, "diag", None), "constraint_name", None)
        if constraint == "uq_focus_sessions_one_active_per_user":
            raise ValueError("An active focus session already exists") from None
        raise
    db.refresh(session)
    return session


def get_active_session(db: Session, user_id: UUID) -> FocusSession | None:
    return db.scalar(
        select(FocusSession)
        .where(FocusSession.user_id == user_id, FocusSession.status == "active")
        .order_by(FocusSession.started_at.desc())
        .limit(1)
    )


def add_interruption(
    db: Session, user_id: UUID, session_id: UUID, note: str
) -> FocusSession | None:
    session = db.scalar(
        select(FocusSession).where(
            FocusSession.id == session_id,
            FocusSession.user_id == user_id,
            FocusSession.status == "active",
        )
    )
    if session is None:
        return None
    session.interruption_notes = [*session.interruption_notes, note.strip()]
    db.commit()
    db.refresh(session)
    return session


def complete_session(
    db: Session, user_id: UUID, session_id: UUID, data: CheckpointCreate
) -> FocusSession | None:
    session = db.scalar(
        select(FocusSession).where(
            FocusSession.id == session_id,
            FocusSession.user_id == user_id,
            FocusSession.status == "active",
        )
    )
    if session is None:
        return None
    ended_at = datetime.now(timezone.utc)
    elapsed_seconds = max(0, int((ended_at - session.started_at).total_seconds()))
    session.ended_at = ended_at
    session.actual_minutes = round(elapsed_seconds / 60)
    session.status = data.status
    session.summary = data.summary.strip()
    session.next_step = data.next_step.strip()
    session.context_links = [link.strip() for link in data.context_links if link.strip()]
    db.commit()
    db.refresh(session)
    return session


def cancel_active_session(db: Session, user_id: UUID, session_id: UUID) -> bool:
    session = db.scalar(
        select(FocusSession).where(
            FocusSession.id == session_id,
            FocusSession.user_id == user_id,
            FocusSession.status == "active",
        )
    )
    if session is None:
        return False
    db.delete(session)
    db.commit()
    return True


def update_checkpoint(
    db: Session, user_id: UUID, session_id: UUID, data: CheckpointUpdate
) -> FocusSession | None:
    session = db.scalar(
        select(FocusSession).where(
            FocusSession.id == session_id,
            FocusSession.user_id == user_id,
            FocusSession.status != "active",
        )
    )
    if session is None:
        return None
    if data.summary is not None:
        session.summary = data.summary.strip()
    if data.next_step is not None:
        session.next_step = data.next_step.strip()
    if data.context_links is not None:
        session.context_links = [link.strip() for link in data.context_links if link.strip()]
    db.commit()
    db.refresh(session)
    return session
