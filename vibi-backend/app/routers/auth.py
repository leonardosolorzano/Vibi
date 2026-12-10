from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select

from app.core.config import (
    AUTH_GUEST_RATE_LIMIT,
    AUTH_LOGIN_RATE_LIMIT,
    AUTH_REGISTER_RATE_LIMIT,
    AUTH_RATE_LIMIT_WINDOW_SECONDS,
)
from app.core.rate_limit import SlidingWindowRateLimiter
from app.models import User
from app.routers.dependencies import CurrentUser, DbDependency
from app.schemas.auth import AuthRequest, TokenResponse, UserRead
from app.services.auth import (
    authenticate_user,
    create_access_token,
    create_guest_user,
    hash_password,
)

router = APIRouter(prefix="/auth", tags=["auth"])

register_limiter = SlidingWindowRateLimiter(
    limit=AUTH_REGISTER_RATE_LIMIT, window_seconds=AUTH_RATE_LIMIT_WINDOW_SECONDS
)
login_limiter = SlidingWindowRateLimiter(
    limit=AUTH_LOGIN_RATE_LIMIT, window_seconds=AUTH_RATE_LIMIT_WINDOW_SECONDS
)
guest_limiter = SlidingWindowRateLimiter(
    limit=AUTH_GUEST_RATE_LIMIT, window_seconds=AUTH_RATE_LIMIT_WINDOW_SECONDS
)


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(register_limiter)],
)
def register(payload: AuthRequest, db: DbDependency) -> TokenResponse:
    email = str(payload.email).lower()
    if db.scalar(select(User).where(User.email == email)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")
    user = User(email=email, password_hash=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return TokenResponse(access_token=create_access_token(user.id), user=UserRead.model_validate(user))


@router.post(
    "/login",
    response_model=TokenResponse,
    dependencies=[Depends(login_limiter)],
)
def login(payload: AuthRequest, db: DbDependency) -> TokenResponse:
    user = authenticate_user(db, str(payload.email).lower(), payload.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return TokenResponse(access_token=create_access_token(user.id), user=UserRead.model_validate(user))


@router.post(
    "/guest",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(guest_limiter)],
)
def guest_access(db: DbDependency) -> TokenResponse:
    user = create_guest_user(db)
    return TokenResponse(access_token=create_access_token(user.id), user=UserRead.model_validate(user))


@router.get("/me", response_model=UserRead)
def read_me(user: CurrentUser) -> UserRead:
    return UserRead.model_validate(user)
