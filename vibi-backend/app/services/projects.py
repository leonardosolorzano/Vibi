from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import FocusSession, Project
from app.schemas.project import ProjectUpdate


def list_projects(db: Session, user_id: UUID) -> list[Project]:
    return list(
        db.scalars(
            select(Project)
            .where(Project.user_id == user_id)
            .order_by(Project.updated_at.desc(), Project.created_at.desc())
        )
    )


def get_project(db: Session, user_id: UUID, project_id: UUID) -> Project | None:
    return db.scalar(
        select(Project).where(Project.id == project_id, Project.user_id == user_id)
    )


def latest_checkpoint(db: Session, project_id: UUID) -> FocusSession | None:
    return db.scalar(
        select(FocusSession)
        .where(
            FocusSession.project_id == project_id,
            FocusSession.ended_at.is_not(None),
        )
        .order_by(FocusSession.ended_at.desc())
        .limit(1)
    )


def update_project(db: Session, user_id: UUID, project_id: UUID, data: ProjectUpdate) -> Project | None:
    project = get_project(db, user_id, project_id)
    if project is None:
        return None
    if data.name is not None:
        project.name = data.name.strip()
    if data.description is not None:
        project.description = data.description.strip()
    if data.color is not None:
        project.color = data.color
    db.commit()
    db.refresh(project)
    return project


def delete_project(db: Session, user_id: UUID, project_id: UUID) -> bool:
    project = get_project(db, user_id, project_id)
    if project is None:
        return False
    db.delete(project)
    db.commit()
    return True
