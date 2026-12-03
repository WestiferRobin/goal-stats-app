import type { ComponentProps } from "react";

/** Native button semantics, including submit behavior, remain caller-controlled. */
export function Button({ variant = "plain", className = "", ...props }: ComponentProps<"button"> & { variant?: "plain" | "primary" | "secondary" }) {
  return <button className={`goalstats-button ${variant === "primary" ? "goalstats-primary" : variant === "secondary" ? "goalstats-secondary" : ""} ${className}`.trim()} {...props} />;
}

export const secondaryButtonClassName = "rounded-lg border border-white/20 px-4 py-2 hover:bg-white/10 disabled:opacity-40";
