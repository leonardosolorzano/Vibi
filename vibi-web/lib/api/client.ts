const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

type ErrorDetail = string | Array<{ msg?: string }>;
type ErrorBody = { detail?: ErrorDetail };

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function detailFrom(body: ErrorBody | null): string | null {
  if (!body?.detail) return null;
  if (typeof body.detail === "string") return body.detail;

  const messages = body.detail.map((item) => item.msg).filter(Boolean);
  return messages.length > 0 ? messages.join(" ") : null;
}

export async function request<T>(path: string, token?: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ErrorBody | null;
    throw new ApiError(
      detailFrom(body) ?? `La API respondió ${response.status}`,
      response.status,
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
