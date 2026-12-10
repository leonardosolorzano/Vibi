import pytest
from fastapi import HTTPException

from app.core.rate_limit import SlidingWindowRateLimiter
from app.models import FocusSession


def test_rate_limiter_blocks_after_limit() -> None:
    limiter = SlidingWindowRateLimiter(limit=2, window_seconds=60)

    limiter.check("client")
    limiter.check("client")

    with pytest.raises(HTTPException) as exc_info:
        limiter.check("client")

    assert exc_info.value.status_code == 429
    assert exc_info.value.headers is not None
    assert "Retry-After" in exc_info.value.headers


def test_rate_limiter_tracks_keys_independently() -> None:
    limiter = SlidingWindowRateLimiter(limit=1, window_seconds=60)

    limiter.check("first")
    limiter.check("second")

    with pytest.raises(HTTPException):
        limiter.check("first")


def test_focus_session_declares_single_active_index() -> None:
    index = next(
        (
            candidate
            for candidate in FocusSession.__table__.indexes
            if candidate.name == "uq_focus_sessions_one_active_per_user"
        ),
        None,
    )

    assert index is not None
    assert index.unique
