"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/form-controls";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { registerUser } from "@/features/auth/api/auth-api";

export function RegisterForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setMessage("");

    if (Array.from(password).length < 15 || Array.from(password).length > 128) {
      setMessage("Password must be between 15 and 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      await registerUser({
        email: email.trim(),
        password,
      });

      router.push("/login");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to create an account. Please try again."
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
        Create an account
      </h1>

      <p className="mt-3 text-slate-400">
        Register to get started with your GoalStats account.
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
              autoComplete="new-password"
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
          <p className="mt-2 text-xs text-slate-400">
            Password must be between 15 and 128 characters.
          </p>
        </div>

        {/* Confirm password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm text-slate-300"
          >
            Confirm password
          </label>

          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              className="auth-password-input"
              required
            />

            <button
              type="button"
              aria-controls="confirmPassword"
              aria-pressed={showConfirmPassword}
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="auth-password-reveal text-sm font-semibold text-pink-300"
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Create account button */}
        <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={isLoading}
        >
            {isLoading ? "Creating account..." : "Create account →"}
        </Button>

        {message && (
          <p role="status" className="text-sm text-pink-300">
            {message}
          </p>
        )}
      </form>

      {/* Login link */}
      <div className="mt-8 border-t border-white/15 pt-6 text-center text-sm">
        <span className="text-slate-300">
          Already have an account?{" "}
        </span>

        <Link
          href="/login"
          className="font-semibold text-pink-300 hover:underline"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
