"use client";

import { useSessionUser } from "../api/session-state";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  logoutUser,
} from "@/features/auth/api/auth-api";

export function AccountControls() {
  const router = useRouter();
  const user = useSessionUser();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    try {
      await logoutUser();
      router.push("/");
      router.refresh();
    } catch {
      setError("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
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
