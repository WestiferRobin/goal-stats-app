"use client";

import { currentSessionUser, subscribeSession } from "../api/session-state";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getCurrentUser,
  logoutUser,
  type AuthUser,
} from "@/features/auth/api/auth-api";

export function AccountControls() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => subscribeSession(() => setUser(currentSessionUser() ?? null)), []);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      setLoading(true);
      setError("");

      try {
        const currentUser = await getCurrentUser();

        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
          setError("Unable to check account status.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadUser();

    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    try {
      await logoutUser();
      setUser(null);
      router.push("/");
      router.refresh();
    } catch {
      setError("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <span className="text-sm text-white/60" role="status">
        Loading...
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {error && (
        <span role="alert" className="text-xs text-pink-300">
          {error}
        </span>
      )}

      {user ? (
        <>
          <span className="max-w-[180px] truncate text-sm text-white">
            {user.email}
          </span>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-lg border border-white/15 bg-[#162437] px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </>
      ) : (
        <>
          <Link
            href="/login"
            className="rounded-lg border border-white/15 bg-[#162437] px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="rounded-lg border border-pink-500/30 bg-[#be185d] px-4 py-3 text-sm font-semibold text-white hover:bg-pink-700"
          >
            Register
          </Link>
        </>
      )}
    </div>
  );
}
