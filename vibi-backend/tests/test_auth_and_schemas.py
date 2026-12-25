from datetime import datetime, timezone
from unittest.mock import Mock
from uuid import uuid4

import jwt
import pytest
from pydantic import ValidationError

from app.core.config import JWT_SECRET_KEY
from app.schemas.auth import UserRead
from app.schemas.focus_session import (
    CheckpointCreate,
    CheckpointUpdate,
    FocusSessionCreate,
    InterruptionCreate,
)
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.services.auth import (
    GUEST_EMAIL_DOMAIN,
    create_access_token,
    create_guest_user,
    hash_password,
    verify_password,
)


def test_password_hash_verifies_only_matching_password() -> None:
    hashed = hash_password("a-secure-password")

    assert hashed != "a-secure-password"
    assert verify_password("a-secure-password", hashed)
    assert not verify_password("another-password", hashed)


def test_access_token_contains_user_id_and_expiration() -> None:
    user_id = uuid4()

    payload = jwt.decode(create_access_token(user_id), JWT_SECRET_KEY, algorithms=["HS256"])

    assert payload["sub"] == str(user_id)
    assert datetime.fromtimestamp(payload["exp"], timezone.utc) > datetime.now(timezone.utc)


def test_guest_user_is_created_without_reusable_credentials() -> None:
    db = Mock()

    user = create_guest_user(db)

    assert user.email.endswith(f"@{GUEST_EMAIL_DOMAIN}")
    assert user.password_hash
    db.add.assert_called_once_with(user)
    db.commit.assert_called_once()
    db.refresh.assert_called_once_with(user)


def test_guest_user_email_is_accepted_by_user_schema() -> None:
    db = Mock()
    user = create_guest_user(db)
    user.created_at = datetime.now(timezone.utc)

    payload = UserRead.model_validate(user)

    assert payload.email == user.email


@pytest.mark.parametrize(
    "schema, payload",
    [
        (ProjectCreate, {"name": "   "}),
        (ProjectUpdate, {"name": "   "}),
        (FocusSessionCreate, {"project_id": str(uuid4()), "intention": "  "}),
        (InterruptionCreate, {"note": "  "}),
        (
            CheckpointCreate,
            {"status": "completed", "summary": "done", "next_step": "  "},
        ),
        (CheckpointUpdate, {"summary": "  "}),
        (CheckpointUpdate, {"next_step": "  "}),
    ],
)
def test_required_user_text_cannot_be_blank(schema, payload) -> None:
    with pytest.raises(ValidationError):
        schema.model_validate(payload)
