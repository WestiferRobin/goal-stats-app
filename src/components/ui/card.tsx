import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`goalstats-card ${className}`.trim()} {...props} />;
}
export function MetricCard({ label, value, compact = false }: { label: string; value: string; compact?: boolean }) {
  return <div className={`goalstats-metric ${compact ? "rounded-xl" : "rounded-2xl"} border border-pink-400/20 bg-pink-500/10 p-5 text-center`}>
    <p className="text-sm text-zinc-300">{label}</p>
    <p className="mt-2 text-3xl font-bold text-pink-400">{value}</p>
  </div>;
}
export function StatLine({ label, value }: { label: string; value: number | string }) {
  return <div className="flex items-center justify-between gap-3"><span className="text-zinc-400">{label}</span><strong>{value}</strong></div>;
}
