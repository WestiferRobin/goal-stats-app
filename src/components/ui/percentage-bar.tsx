/** Rendering only. Callers convert fractions to percentages and retain their existing bounds. */
export function PercentageBar({ value, className }: { value: number; className?: string }) {
  return <div className={`goalstats-bar ${className ?? ""}`.trim()} style={{ width: `${value}%` }} />;
}
