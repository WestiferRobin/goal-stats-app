"use client";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { getCurrentUser } from "../api/auth-api";
import { markSessionUnavailable, markSessionVerifying, sessionRevision, useAccessState } from "../api/session-state";

/** All functional descendants share native inert semantics; public headings and account actions stay outside. */
export function FeatureAccess({children}: {children: ReactNode}) {
  const state = useAccessState(), id = useId(), locked = state !== "authenticated";
  async function retry() {
    markSessionVerifying();
    const started = sessionRevision();
    try { await getCurrentUser(); } catch { if (started === sessionRevision()) markSessionUnavailable(); }
  }
  return <div className="workspace-access" data-access-state={state}>
    {locked && <div className="workspace-access-prompt" id={id} role={state === "unavailable" ? "alert" : "status"}>
      <p>{state === "verifying" ? "Checking account…" : state === "unavailable" ? "Account unavailable. Workspace locked." : "Preview only. Log in to use this workspace."}</p>
      <div className="workspace-access-actions">
        {state === "unavailable" && <button type="button" className="goalstats-button goalstats-secondary" onClick={() => void retry()}>Retry account check</button>}
        <Link className="goalstats-button goalstats-primary" href="/login">Log in</Link>
        <Link className="goalstats-button goalstats-secondary" href="/register">Register</Link>
      </div>
    </div>}
    <div inert={locked} data-protected-workspace="" className={locked ? "workspace-preview-locked" : undefined}>
      <fieldset disabled={locked} aria-describedby={locked ? id : undefined} className="m-0 min-w-0 border-0 p-0">{children}</fieldset>
    </div>
  </div>;
}
