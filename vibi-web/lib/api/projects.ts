import type { NewProjectInput, Project, ProjectUpdateInput } from "@/types/vibi";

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

export function updateProject(
  token: string,
  projectId: string,
  project: ProjectUpdateInput,
): Promise<Project> {
  return request<Project>(`/projects/${projectId}`, token, {
    method: "PATCH",
    body: JSON.stringify(project),
  });
}

export function deleteProject(token: string, projectId: string): Promise<void> {
  return request<void>(`/projects/${projectId}`, token, {
    method: "DELETE",
  });
}
