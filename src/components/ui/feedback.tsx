import type { ComponentProps } from "react";

/** No automatic retry: mutation recovery belongs to the owning feature. */
export function Feedback({ role = "status", className = "", ...props }: ComponentProps<"p">) {
  return <p className={`goalstats-feedback ${className}`.trim()} role={role} {...props} />;
}
