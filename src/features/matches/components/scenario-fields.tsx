"use client";
import { MetricCard } from "@/components/ui/card";
import { Input } from "@/components/ui/form-controls";
import React from "react";
export function StatInput({
  label,
  value,
  setValue,
  max = 1000,
  errorId,
}: {
  label: string;
  value: number;
  setValue: React.Dispatch<React.SetStateAction<number>>;
  max?: number;
  errorId?: string;
}) {
  const id = React.useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium text-zinc-200">
        {label}
      </label>

      <Input id={id}
        type="number"
        aria-invalid={!!errorId} aria-describedby={errorId}
        aria-label={label}
        required
        step={label.includes("Possession") ? "any" : 1}
        min="0"
        max={max}
        value={Number.isNaN(value) ? "" : value}
        onChange={(event) => setValue(event.target.value === "" ? NaN : Number(event.target.value))}
        className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400"
      />
    </div>
  );
}

export function ProbabilityCard({ label, value }: { label: string; value: string }) {
  return <MetricCard label={label} value={value} compact />;
}
