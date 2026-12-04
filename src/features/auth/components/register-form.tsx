"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/form-controls";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setMessage("Registration is not connected to the backend yet.");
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
              className="w-full pr-16"
              required
            />

            <button
              type="button"
              aria-controls="password"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-pink-300"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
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
              className="w-full pr-16"
              required
            />

            <button
              type="button"
              aria-controls="confirmPassword"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-pink-300"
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
        >
          Create account →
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
