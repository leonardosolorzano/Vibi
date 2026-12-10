import time
from collections import deque
from threading import Lock

from fastapi import HTTPException, Request, status


class SlidingWindowRateLimiter:
    """In-memory sliding-window limiter for a single process.

    It is intentionally dependency-free and good enough for the MVP/single-worker
    deployment. When running multiple API workers or replicas, move the counters to
    a shared store such as Redis.
    """

    def __init__(self, limit: int, window_seconds: int) -> None:
        self.limit = max(1, limit)
        self.window_seconds = max(1, window_seconds)
        self._events: dict[str, deque[float]] = {}
        self._lock = Lock()

    @staticmethod
    def client_key(request: Request) -> str:
        client = request.client
        return client.host if client and client.host else "unknown"

    def check(self, key: str) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            events = self._events.setdefault(key, deque())
            while events and events[0] <= cutoff:
                events.popleft()

            if len(events) >= self.limit:
                retry_after = max(1, int(self.window_seconds - (now - events[0])))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many attempts. Please try again later.",
                    headers={"Retry-After": str(retry_after)},
                )

            events.append(now)
            if len(self._events) > 10_000:
                self._prune(cutoff)

    def _prune(self, cutoff: float) -> None:
        stale_keys = [
            key
            for key, events in self._events.items()
            if not events or events[-1] <= cutoff
        ]
        for key in stale_keys:
            del self._events[key]

    def __call__(self, request: Request) -> None:
        self.check(self.client_key(request))
