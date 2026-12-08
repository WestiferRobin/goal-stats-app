"use client";
import { useSyncExternalStore } from "react";
import { requiresFootballSession } from "@/lib/api/access-policy";
import type { AuthUser } from "./auth-api";

export type AccessState = "verifying" | "guest" | "authenticated" | "unavailable";
let user: AuthUser | null | undefined;
let access: AccessState = "verifying";
let revision = 0;
const listeners = new Set<() => void>();
export const sessionRevision = () => revision;
export const currentAccessState = () => access;
export const currentSessionUser = () => access === "authenticated" ? user : access === "guest" ? null : undefined;
export const isAuthenticated = () => access === "authenticated";
export function subscribeSession(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
export function useAccessState() { return useSyncExternalStore(subscribeSession, currentAccessState, () => "verifying" as AccessState); }
export function useSessionUser() { return useSyncExternalStore(subscribeSession, currentSessionUser, () => undefined); }
function publish() { listeners.forEach(listener => listener()); }

export function observeSession(next: AuthUser | null) {
  const identity = next ? String(next.user_id) : "guest";
  let previous = user === undefined ? null : user ? String(user.user_id) : "guest";
  try { previous ??= sessionStorage.getItem("goalstats-account"); } catch { /* Storage is optional. */ }
  const nextAccess = next ? "authenticated" : "guest";
  if (previous !== identity) {
    try {
      if (!(previous === "guest" && next !== null)) sessionStorage.removeItem("goalstats-current-prediction");
      sessionStorage.removeItem("goalstats-pending-save");
    } catch { /* In-memory state is still discarded. */ }
  }
  if (previous !== identity || access !== nextAccess) revision++;
  user = next; access = nextAccess;
  try { sessionStorage.setItem("goalstats-account", identity); } catch { /* Optional storage. */ }
  publish();
}

/** Remove rendered private data, but preserve an uncertain-write marker for the same account. */
export function markSessionUnavailable() {
  if (access !== "unavailable") revision++;
  user = undefined; access = "unavailable";
  try { sessionStorage.removeItem("goalstats-current-prediction"); } catch { /* Optional storage. */ }
  publish();
}
export function markSessionVerifying() {
  if (access !== "verifying") revision++;
  user = undefined; access = "verifying"; publish();
}
export function announceSessionChange() {
  try { localStorage.setItem("goalstats-session-change", crypto.randomUUID()); } catch { /* Focus revalidation remains available. */ }
}

/** Retain raw HTTP statuses and uncertain writes; never replay a mutation. */
export async function privateRequest(url: string, options: RequestInit = {}) {
  if (!isAuthenticated()) return Response.json({detail: "Log in to use this feature."}, {status: 401});
  const started = revision;
  const response = await fetch(url, { ...options, cache: "no-store", credentials: "same-origin" });
  if (started !== revision) throw new DOMException("Account changed", "AbortError");
  if (response.status === 401) observeSession(null);
  return response;
}
export function footballRequest(url: string, options: RequestInit = {}) {
  const target = new URL(url, "http://localhost");
  return requiresFootballSession(target.pathname.replace("/api/football/", ""), target.searchParams)
    ? privateRequest(url, options) : fetch(url, options);
}
