"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/form-controls";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { loginUser } from "@/features/auth/api/auth-api";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setMessage("");
    setIsLoading(true);

    try {
      await loginUser({
        email: email.trim(),
        password,
      });

      router.push("/");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-pink-300">
        GoalStats Account
      </p>

      <h1 className="text-3xl font-bold text-white">
        Welcome back
      </h1>

      <p className="mt-3 text-slate-400">
        Log in to continue to GoalStats.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {/* Email address */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm text-slate-300"
          >
            Email address
          </label>

          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="!w-full"
            required
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm text-slate-300"
          >
            Password
          </label>

          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="auth-password-input"
              required
            />

            <button
              type="button"
              aria-controls="password"
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
              className="auth-password-reveal text-sm font-semibold text-pink-300"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Login button */}
        <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={isLoading}
        >
            {isLoading ? "Logging in..." : "Log in →"}
        </Button>

        {message && (
          <p role="status" className="text-sm text-slate-300">
            {message}
          </p>
        )}
      </form>

      {/* Registration link */}
      <div className="mt-8 border-t border-white/15 pt-6 text-center text-sm">
        <span className="text-slate-300">
          New to GoalStats?{" "}
        </span>

        <Link
          href="/register"
          className="font-semibold text-pink-300 hover:underline"
        >
          Create an account
        </Link>
      </div>
    </div>
  );
}
