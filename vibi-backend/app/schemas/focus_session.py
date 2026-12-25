from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


SessionStatus = Literal["active", "completed", "partial", "blocked"]


class FocusSessionCreate(BaseModel):
    project_id: UUID
    intention: str = Field(min_length=1, max_length=500)
    planned_minutes: int | None = Field(default=None, ge=1, le=1440)

    @field_validator("intention")
    @classmethod
    def intention_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Intention cannot be blank")
        return value


class InterruptionCreate(BaseModel):
    note: str = Field(min_length=1, max_length=500)

    @field_validator("note")
    @classmethod
    def note_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Interruption note cannot be blank")
        return value


class CheckpointCreate(BaseModel):
    status: Literal["completed", "partial", "blocked"]
    summary: str = Field(min_length=1, max_length=2000)
    next_step: str = Field(min_length=1, max_length=1000)
    context_links: list[str] = Field(default_factory=list, max_length=30)

    @field_validator("summary", "next_step")
    @classmethod
    def checkpoint_text_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Checkpoint text cannot be blank")
        return value


class CheckpointUpdate(BaseModel):
    summary: str | None = Field(default=None, min_length=1, max_length=2000)
    next_step: str | None = Field(default=None, min_length=1, max_length=1000)
    context_links: list[str] | None = Field(default=None, max_length=30)

    @field_validator("summary", "next_step")
    @classmethod
    def checkpoint_text_must_not_be_blank(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("Checkpoint text cannot be blank")
        return value


class FocusSessionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    intention: str
    planned_minutes: int | None
    started_at: datetime
    ended_at: datetime | None
    actual_minutes: int | None
    status: SessionStatus
    interruption_notes: list[str]
    summary: str | None
    next_step: str | None
    context_links: list[str]
