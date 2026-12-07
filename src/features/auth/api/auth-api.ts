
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
    let response: Response;

    try {
      response = await fetch(`/api/auth/${path}`, {
        method,
        credentials: "same-origin",
        cache: "no-store",
        headers:
          body !== undefined
            ? { "Content-Type": "application/json" }
            : undefined,
        body:
          body !== undefined
            ? JSON.stringify(body)
            : undefined,
      });
    } catch {
      throw new Error(
        "Authentication service is unavailable. Please try again."
      );
    }

    const data = await response.json().catch(() => null);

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

  export async function getCurrentUser(): Promise<AuthUser | null> {
    try {
      return await authRequest<AuthUser>("me", "GET");
    } catch (error) {
      if (error instanceof AuthApiError && error.status === 401) {
        return null;
      }

      throw error;
    }
  }

  export function logoutUser() {
    return authRequest<{ message: string }>(
      "logout",
      "POST"
    );
  }
