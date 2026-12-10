import type { NewProjectInput, Project } from "@/types/vibi";

import { request } from "./client";

export function listProjects(token: string): Promise<Project[]> {
  return request<Project[]>("/projects", token);
}

export function createProject(token: string, project: NewProjectInput): Promise<Project> {
  return request<Project>("/projects", token, {
    method: "POST",
    body: JSON.stringify(project),
  });
}
