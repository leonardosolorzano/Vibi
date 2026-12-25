from uuid import UUID

from fastapi import APIRouter, HTTPException, status

from app.models import Project
from app.routers.dependencies import CurrentUser, DbDependency
from app.schemas.project import ProjectCreate, ProjectRead, ProjectUpdate
from app.services.projects import (
    delete_project,
    get_project,
    latest_checkpoint,
    list_projects,
    update_project,
)

router = APIRouter(prefix="/projects", tags=["projects"])


def with_checkpoint(db: DbDependency, project: Project) -> ProjectRead:
    result = ProjectRead.model_validate(project)
    checkpoint = latest_checkpoint(db, project.id)
    if checkpoint is None:
        return result
    return result.model_copy(
        update={
            "last_next_step": checkpoint.next_step,
            "last_summary": checkpoint.summary,
            "last_context_links": checkpoint.context_links,
            "last_session_at": checkpoint.ended_at,
            "last_status": checkpoint.status,
            "last_session_id": checkpoint.id,
        }
    )


@router.get("", response_model=list[ProjectRead])
def read_projects(db: DbDependency, user: CurrentUser) -> list[ProjectRead]:
    return [with_checkpoint(db, project) for project in list_projects(db, user.id)]


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: DbDependency, user: CurrentUser) -> ProjectRead:
    project = Project(
        user_id=user.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        color=payload.color,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return with_checkpoint(db, project)


@router.get("/{project_id}", response_model=ProjectRead)
def read_project(project_id: UUID, db: DbDependency, user: CurrentUser) -> ProjectRead:
    project = get_project(db, user.id, project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return with_checkpoint(db, project)


@router.patch("/{project_id}", response_model=ProjectRead)
def patch_project(
    project_id: UUID, payload: ProjectUpdate, db: DbDependency, user: CurrentUser
) -> ProjectRead:
    project = update_project(db, user.id, project_id, payload)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return with_checkpoint(db, project)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_project(project_id: UUID, db: DbDependency, user: CurrentUser) -> None:
    deleted = delete_project(db, user.id, project_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
