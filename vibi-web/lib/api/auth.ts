import type { AuthMode, AuthResponse, User } from "@/types/vibi";

import { request } from "./client";

let guestAccessRequest: Promise<AuthResponse> | null = null;

export function authenticate(mode: AuthMode, email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>(`/auth/${mode}`, undefined, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function guestAccess(): Promise<AuthResponse> {
  if (!guestAccessRequest) {
    guestAccessRequest = request<AuthResponse>("/auth/guest", undefined, {
      method: "POST",
    }).finally(() => {
      guestAccessRequest = null;
    });
  }

  return guestAccessRequest;
}

export function me(token: string): Promise<User> {
  return request<User>("/auth/me", token);
}
