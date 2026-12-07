"use client";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { getCurrentUser } from "../api/auth-api";
import { observeSession, sessionRevision, subscribeSession } from "../api/session-state";

/** Revalidate before restoring browser state; discard feature controllers on account changes. */
export function SessionBoundary({ children }: { children: ReactNode }) {
  const privatePage = ["/matches", "/predictions", "/analytics"].includes(usePathname());
  const revision = useSyncExternalStore(subscribeSession, sessionRevision, () => 0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    const check = () => { void getCurrentUser().then(() => {
      if (active) { setReady(true); setError(false); }
    }).catch(() => { if (active) setError(true); }); };
    const storage = (event: StorageEvent) => { if (event.key === "goalstats-session-change") { observeSession(null); check(); } };
    const visibility = () => { if (document.visibilityState === "visible") check(); };
    check();
    window.addEventListener("focus", check);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", visibility);
    const timer = window.setInterval(check, 60_000);
    return () => { active = false; clearInterval(timer); window.removeEventListener("focus", check); window.removeEventListener("storage", storage); document.removeEventListener("visibilitychange", visibility); };
  }, []);
  if (!privatePage) return <Fragment>{children}</Fragment>;
  return error ? <p role="alert">Unable to verify your account. <button onClick={() => window.location.reload()}>Reload to check again</button></p> : ready ? <Fragment key={revision}>{children}</Fragment> : <p role="status">Checking account...</p>;
}
