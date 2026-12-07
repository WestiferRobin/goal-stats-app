"use client";
import type { AuthUser } from "./auth-api";

let user: AuthUser | null | undefined;
let revision = 0;
const listeners = new Set<() => void>();
export const sessionRevision = () => revision;
export const currentSessionUser = () => user;
export function subscribeSession(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }

export function observeSession(next: AuthUser | null) {
  const identity = next ? String(next.user_id) : "guest";
  let previous = user === undefined ? null : user ? String(user.user_id) : "guest";
  try { previous ??= sessionStorage.getItem("goalstats-account"); } catch { /* Storage is optional. */ }
  user = next;
  if (previous !== identity) {
    try {
      // A guest draft contains no restored private record; it may survive first login.
      if (!(previous === "guest" && next !== null)) sessionStorage.removeItem("goalstats-current-prediction");
      sessionStorage.removeItem("goalstats-pending-save");
    } catch { /* In-memory state is still discarded. */ }
    revision++;
  }
  try { sessionStorage.setItem("goalstats-account", identity); } catch { /* Optional storage. */ }
  listeners.forEach(listener => listener());
}

export function announceSessionChange() {
  try { localStorage.setItem("goalstats-session-change", crypto.randomUUID()); } catch { /* Focus revalidation remains available. */ }
}

/** Retain raw HTTP statuses and uncertain writes; never replay a mutation. */
export async function privateRequest(url: string, options: RequestInit = {}) {
  if (user === null) return Response.json({detail: "Log in to access saved scenarios and predictions."}, {status: 401});
  const started = revision;
  const response = await fetch(url, { ...options, cache: "no-store", credentials: "same-origin" });
  if (started !== revision) throw new DOMException("Account changed", "AbortError");
  if (response.status === 401) observeSession(null);
  return response;
}
