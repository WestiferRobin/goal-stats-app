"use client";
import { Fragment, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getCurrentUser } from "../api/auth-api";
import { markSessionUnavailable, observeSession, sessionRevision, subscribeSession } from "../api/session-state";

/** One verification owner; account transitions discard controllers without removing the public shell. */
export function SessionBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const protectedView = ["/matches", "/teams", "/predictions", "/analytics"].includes(pathname);
  const revision = useSyncExternalStore(subscribeSession, sessionRevision, () => 0);
  useEffect(() => {
    const check = () => {
      const started = sessionRevision();
      void getCurrentUser().catch(() => { if (started === sessionRevision()) markSessionUnavailable(); });
    };
    const storage = (event: StorageEvent) => { if (event.key === "goalstats-session-change") { observeSession(null); check(); } };
    const visibility = () => { if (document.visibilityState === "visible") check(); };
    check();
    window.addEventListener("focus", check);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", visibility);
    const timer = window.setInterval(check, 60_000);
    return () => { clearInterval(timer); window.removeEventListener("focus", check); window.removeEventListener("storage", storage); document.removeEventListener("visibilitychange", visibility); };
  }, []);
  return <Fragment key={protectedView ? revision : "public"}>{children}</Fragment>;
}
