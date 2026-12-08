import { announceSessionChange, currentSessionUser, observeSession, sessionRevision } from "./session-state";

export type AuthUser = {
    user_id: number;
    email: string;
    created_at: string;
  };

  type Credentials = {
    email: string;
    password: string;
  };

  async function authRequest<T>(
    path: string,
    method: "GET" | "POST",
    body?: Credentials
  ): Promise<T> {
    const started = sessionRevision();
    let response: Response;

    try {
      response = await fetch(`/api/auth/${path}`, {
        method,
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...(method === "POST" ? { "X-GoalStats-CSRF": "1" } : {}),
        },
        body:
          body !== undefined
            ? JSON.stringify(body)
            : undefined,
      });
    } catch {
      if (path === "me" && started !== sessionRevision()) return (currentSessionUser() ?? null) as T;
      throw new Error(
        "Authentication service is unavailable. Please try again."
      );
    }

    const data = await response.json().catch(() => null);

    if (path === "me" && started !== sessionRevision()) return (currentSessionUser() ?? null) as T;
    if (!response.ok) {
      throw new AuthApiError(
        response.status,
        typeof data?.detail === "string"
          ? data.detail
          : "Authentication request failed. Please try again."
      );
    }

    if (data === null) {
      throw new Error("Invalid authentication service response.");
    }

    if (path === "me" || path === "login") observeSession(data as AuthUser);
    if (path === "logout") observeSession(null);
    if (path === "login" || path === "logout") announceSessionChange();
    return data as T;
  }

  export class AuthApiError extends Error {
    constructor(
      public readonly status: number,
      message: string
    ) {
      super(message);
      this.name = "AuthApiError";
    }
  }

  export function registerUser(credentials: Credentials) {
    return authRequest<AuthUser>(
      "register",
      "POST",
      credentials
    );
  }

  export function loginUser(credentials: Credentials) {
    return authRequest<AuthUser>(
      "login",
      "POST",
      credentials
    );
  }

  async function verifyCurrentUser(): Promise<AuthUser | null> {
    const started = sessionRevision();
    try {
      return await authRequest<AuthUser>("me", "GET");
    } catch (error) {
      if (started !== sessionRevision()) return currentSessionUser() ?? null;
      if (error instanceof AuthApiError && error.status === 401) {
        observeSession(null);
        return null;
      }

      throw error;
    }
  }

  let verification: { revision: number; promise: Promise<AuthUser | null> } | undefined;
  export function getCurrentUser(): Promise<AuthUser | null> {
    const revision = sessionRevision();
    if (verification?.revision === revision) return verification.promise;
    const promise = verifyCurrentUser().finally(() => {
      if (verification?.promise === promise) verification = undefined;
    });
    verification = { revision, promise };
    return promise;
  }

  export function logoutUser() {
    return authRequest<{ message: string }>(
      "logout",
      "POST"
    );
  }
