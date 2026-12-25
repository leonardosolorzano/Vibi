export type User = {
  id: string;
  email: string;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: User;
};

export type AuthMode = "login" | "register";

export type NewProjectInput = {
  name: string;
  description: string;
  color: string;
};

export type StartSessionInput = {
  project_id: string;
  intention: string;
  planned_minutes: number | null;
};

export type CheckpointInput = {
  status: "completed" | "partial" | "blocked";
  summary: string;
  next_step: string;
  context_links: string[];
};

export type Project = {
  id: string;
  name: string;
  description: string;
  color: string | null;
  created_at: string;
  last_next_step: string | null;
  last_summary: string | null;
  last_context_links: string[];
  last_session_at: string | null;
  last_status: "completed" | "partial" | "blocked" | null;
  last_session_id: string | null;
};

export type ProjectUpdateInput = {
  name?: string;
  description?: string;
  color?: string;
};

export type CheckpointUpdateInput = {
  summary?: string;
  next_step?: string;
  context_links?: string[];
};

export type FocusSession = {
  id: string;
  project_id: string;
  intention: string;
  planned_minutes: number | null;
  started_at: string;
  ended_at: string | null;
  actual_minutes: number | null;
  status: "active" | "completed" | "partial" | "blocked";
  interruption_notes: string[];
  summary: string | null;
  next_step: string | null;
  context_links: string[];
};
