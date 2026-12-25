import type {
  CheckpointInput,
  CheckpointUpdateInput,
  FocusSession,
  StartSessionInput,
} from "@/types/vibi";

import { request } from "./client";

export function getActiveSession(token: string): Promise<FocusSession | null> {
  return request<FocusSession | null>("/sessions/active", token);
}

export function startSession(token: string, session: StartSessionInput): Promise<FocusSession> {
  return request<FocusSession>("/sessions", token, {
    method: "POST",
    body: JSON.stringify(session),
  });
}

export function addInterruption(
  token: string,
  sessionId: string,
  note: string,
): Promise<FocusSession> {
  return request<FocusSession>(`/sessions/${sessionId}/interruptions`, token, {
    method: "POST",
    body: JSON.stringify({ note }),
  });
}

export function saveCheckpoint(
  token: string,
  sessionId: string,
  checkpoint: CheckpointInput,
): Promise<FocusSession> {
  return request<FocusSession>(`/sessions/${sessionId}/checkpoint`, token, {
    method: "POST",
    body: JSON.stringify(checkpoint),
  });
}

export function updateCheckpoint(
  token: string,
  sessionId: string,
  checkpoint: CheckpointUpdateInput,
): Promise<FocusSession> {
  return request<FocusSession>(`/sessions/${sessionId}/checkpoint`, token, {
    method: "PATCH",
    body: JSON.stringify(checkpoint),
  });
}

export function cancelSession(token: string, sessionId: string): Promise<void> {
  return request<void>(`/sessions/${sessionId}`, token, {
    method: "DELETE",
  });
}
