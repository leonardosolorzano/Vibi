import * as auth from "./auth";
import * as projects from "./projects";
import * as sessions from "./sessions";

export const api = {
  ...auth,
  ...projects,
  ...sessions,
};
