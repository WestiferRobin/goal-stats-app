import type { ComponentProps } from "react";

// Keep native values, constraints, labels and event types; no implicit number coercion.
export function Input({ className = "", ...props }: ComponentProps<"input">) { return <input className={`goalstats-input ${className}`.trim()} {...props} />; }
export function Select({ className = "", ...props }: ComponentProps<"select">) { return <select className={`goalstats-input ${className}`.trim()} {...props} />; }
export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) { return <textarea className={`goalstats-input ${className}`.trim()} {...props} />; }

export const panelControlClassName = "rounded-lg border border-white/20 bg-black/60 p-3 text-white";
