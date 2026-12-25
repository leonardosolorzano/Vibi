"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { api } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { getErrorMessage } from "@/lib/errors";
import type {
  AuthMode,
  AuthResponse,
  CheckpointInput,
  CheckpointUpdateInput,
  FocusSession,
  NewProjectInput,
  Project,
  ProjectUpdateInput,
  StartSessionInput,
  User,
} from "@/types/vibi";

const TOKEN_KEY = "vibi-token";
const GUEST_TOKEN_KEY = "vibi-guest-token";
const GUEST_EMAIL_SUFFIX = "@guest.vibi.app";
const NO_SESSION_MESSAGE =
  "No pudimos conectar con tu espacio de trabajo. Reintenta la conexión.";
const ACTIVE_SESSION_REQUIRED_MESSAGE =
  "No hay un bloque activo. Actualiza la página e inténtalo de nuevo.";
const SESSION_RECOVERED_MESSAGE =
  "Ya había un bloque en curso. Lo hemos recuperado para que continúes.";
const SESSION_START_FAILED_MESSAGE =
  "No pudimos iniciar el bloque. Actualiza la página e inténtalo de nuevo.";
const SESSION_EXPIRED_MESSAGE =
  "Tu sesión expiró. Abrimos un espacio de invitado; vuelve a iniciar sesión si quieres recuperar tu cuenta.";
const BLOCK_CLOSED_MESSAGE =
  "El bloque ya no estaba activo. Hemos actualizado tu espacio.";
const CHECKPOINT_NOT_SAVED_MESSAGE =
  "El bloque ya no estaba activo, así que no se guardó el checkpoint.";

function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function useWorkspace() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeSession, setActiveSession] = useState<FocusSession | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const bootstrapped = useRef(false);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? projects[0] ?? null,
    [projects, selectedProjectId],
  );

  const isGuest = user === null || user.email.endsWith(GUEST_EMAIL_SUFFIX);

  const loadWorkspace = useCallback(async (accessToken: string) => {
    const [currentUser, nextProjects, currentSession] = await Promise.all([
      api.me(accessToken),
      api.listProjects(accessToken),
      api.getActiveSession(accessToken),
    ]);

    setUser(currentUser);
    setProjects(nextProjects);
    setSelectedProjectId((current) =>
      nextProjects.some((project) => project.id === current)
        ? current
        : (nextProjects[0]?.id ?? ""),
    );
    setActiveSession(currentSession);
    setError("");
  }, []);

  const adoptSession = useCallback(
    async (result: AuthResponse, options: { rememberAsGuest?: boolean } = {}) => {
      await loadWorkspace(result.access_token);

      setToken(result.access_token);
      window.localStorage.setItem(TOKEN_KEY, result.access_token);
      if (options.rememberAsGuest) {
        window.localStorage.setItem(GUEST_TOKEN_KEY, result.access_token);
      }
    },
    [loadWorkspace],
  );

  const connectAsGuest = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const savedGuestToken = window.localStorage.getItem(GUEST_TOKEN_KEY);
      if (savedGuestToken) {
        try {
          await loadWorkspace(savedGuestToken);
          setToken(savedGuestToken);
          window.localStorage.setItem(TOKEN_KEY, savedGuestToken);
          return;
        } catch (guestError) {
          if (isUnauthorized(guestError)) {
            window.localStorage.removeItem(GUEST_TOKEN_KEY);
          }
        }
      }

      const result = await api.guestAccess();
      await adoptSession(result, { rememberAsGuest: true });
    } catch (guestError) {
      setError(getErrorMessage(guestError));
    } finally {
      setBusy(false);
    }
  }, [adoptSession, loadWorkspace]);

  const clearSessionState = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setProjects([]);
    setActiveSession(null);
    setSelectedProjectId("");
  }, []);

  const recoverExpiredSession = useCallback(async () => {
    clearSessionState();
    await connectAsGuest();
    if (window.localStorage.getItem(TOKEN_KEY)) {
      setError(SESSION_EXPIRED_MESSAGE);
    }
  }, [clearSessionState, connectAsGuest]);

  const bootstrap = useCallback(async () => {
    const savedToken = window.localStorage.getItem(TOKEN_KEY);
    let expired = false;

    if (savedToken) {
      try {
        await loadWorkspace(savedToken);
        setToken(savedToken);
        setReady(true);
        return;
      } catch (bootstrapError) {
        expired = isUnauthorized(bootstrapError);
        window.localStorage.removeItem(TOKEN_KEY);
      }
    }

    await connectAsGuest();
    if (expired && window.localStorage.getItem(TOKEN_KEY)) {
      setError(SESSION_EXPIRED_MESSAGE);
    }
    setReady(true);
  }, [connectAsGuest, loadWorkspace]);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    void bootstrap();
  }, [bootstrap]);

  const withSession = useCallback(
    async (task: (accessToken: string) => Promise<void>): Promise<boolean> => {
      if (!token) {
        setError(NO_SESSION_MESSAGE);
        return false;
      }

      setBusy(true);
      setError("");

      try {
        await task(token);
        return true;
      } catch (actionError) {
        if (isUnauthorized(actionError)) {
          await recoverExpiredSession();
          return false;
        }
        setError(getErrorMessage(actionError));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [recoverExpiredSession, token],
  );

  const authenticate = useCallback(
    async (mode: AuthMode, email: string, password: string) => {
      const result = await api.authenticate(mode, email, password);
      await adoptSession(result);
    },
    [adoptSession],
  );

  const signOut = useCallback(async () => {
    clearSessionState();
    await connectAsGuest();
  }, [clearSessionState, connectAsGuest]);

  const createProject = useCallback(
    (input: NewProjectInput) =>
      withSession(async (accessToken) => {
        const project = await api.createProject(accessToken, input);
        setProjects((current) => [project, ...current]);
        setSelectedProjectId(project.id);
      }),
    [withSession],
  );

  const updateProject = useCallback(
    (projectId: string, input: ProjectUpdateInput) =>
      withSession(async (accessToken) => {
        const updated = await api.updateProject(accessToken, projectId, input);
        setProjects((current) => current.map((project) => (project.id === projectId ? updated : project)));
      }),
    [withSession],
  );

  const deleteProject = useCallback(
    (projectId: string) =>
      withSession(async (accessToken) => {
        await api.deleteProject(accessToken, projectId);
        setProjects((current) => {
          const next = current.filter((project) => project.id !== projectId);
          setSelectedProjectId((selected) => (selected === projectId ? (next[0]?.id ?? "") : selected));
          return next;
        });
        setActiveSession((current) => (current?.project_id === projectId ? null : current));
      }),
    [withSession],
  );

  const startSession = useCallback(
    (input: StartSessionInput) =>
      withSession(async (accessToken) => {
        try {
          setActiveSession(await api.startSession(accessToken, input));
        } catch (startError) {
          if (!(startError instanceof ApiError) || startError.status !== 409) {
            throw startError;
          }

          const currentSession = await api.getActiveSession(accessToken);
          setActiveSession(currentSession);
          throw new Error(
            currentSession ? SESSION_RECOVERED_MESSAGE : SESSION_START_FAILED_MESSAGE,
          );
        }
      }),
    [withSession],
  );

  const addInterruption = useCallback(
    (note: string) =>
      withSession(async (accessToken) => {
        if (!activeSession) throw new Error(ACTIVE_SESSION_REQUIRED_MESSAGE);

        try {
          setActiveSession(await api.addInterruption(accessToken, activeSession.id, note));
        } catch (actionError) {
          if (actionError instanceof ApiError && actionError.status === 404) {
            setActiveSession(await api.getActiveSession(accessToken));
            throw new Error(BLOCK_CLOSED_MESSAGE);
          }
          throw actionError;
        }
      }),
    [activeSession, withSession],
  );

  const saveCheckpoint = useCallback(
    (input: CheckpointInput) =>
      withSession(async (accessToken) => {
        if (!activeSession) throw new Error(ACTIVE_SESSION_REQUIRED_MESSAGE);

        try {
          await api.saveCheckpoint(accessToken, activeSession.id, input);
        } catch (actionError) {
          if (actionError instanceof ApiError && actionError.status === 404) {
            setActiveSession(await api.getActiveSession(accessToken));
            throw new Error(CHECKPOINT_NOT_SAVED_MESSAGE);
          }
          throw actionError;
        }

        const refreshedProjects = await api.listProjects(accessToken);
        setProjects(refreshedProjects);
        setActiveSession(null);
      }),
    [activeSession, withSession],
  );

  const cancelActiveSession = useCallback(
    () =>
      withSession(async (accessToken) => {
        if (!activeSession) throw new Error(ACTIVE_SESSION_REQUIRED_MESSAGE);
        try {
          await api.cancelSession(accessToken, activeSession.id);
        } catch (actionError) {
          if (actionError instanceof ApiError && actionError.status === 404) {
            setActiveSession(null);
            return;
          }
          throw actionError;
        }
        setActiveSession(null);
      }),
    [activeSession, withSession],
  );

  const editCheckpoint = useCallback(
    (sessionId: string, input: CheckpointUpdateInput) =>
      withSession(async (accessToken) => {
        await api.updateCheckpoint(accessToken, sessionId, input);
        const refreshedProjects = await api.listProjects(accessToken);
        setProjects(refreshedProjects);
      }),
    [withSession],
  );

  const selectProject = useCallback((projectId: string) => {
    setSelectedProjectId(projectId);
  }, []);

  return {
    ready,
    busy,
    error,
    user,
    isGuest,
    hasSession: Boolean(token),
    projects,
    selectedProject,
    activeSession,
    connectAsGuest,
    signOut,
    authenticate,
    createProject,
    updateProject,
    deleteProject,
    startSession,
    addInterruption,
    saveCheckpoint,
    cancelActiveSession,
    editCheckpoint,
    selectProject,
  };
}
