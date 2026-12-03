"use client";
import { Card } from "@/components/ui/card";
import { type TeamStats } from "@/lib/football";
import React from "react";
export { MetricCard } from "@/components/ui/card";

export function SmallProbability({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/40 p-3 text-center">
      <p className="text-xs text-zinc-400">
        {label}
      </p>

      <p className="mt-1 font-bold text-pink-400">
        {value}
      </p>
    </div>
  );
}

export function InfoPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card >
      <p className="text-sm font-semibold uppercase tracking-widest text-pink-400">
        {title}
      </p>

      <div className="mt-3">{children}</div>
    </Card>
  );
}

export function TeamStateCard({
  name,
  stats,
}: {
  name: string;
  stats: TeamStats;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <h3 className="text-xl font-bold">
        {name}
      </h3>

      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
        <StatLine
          label="Goals"
          value={stats.goals}
        />

        <StatLine
          label="Possession"
          value={`${stats.possession}%`}
        />

        <StatLine
          label="Shots"
          value={stats.shots}
        />

        <StatLine
          label="Shots on Target"
          value={stats.shots_on_target}
        />

        <StatLine
          label="Big Chances"
          value={stats.big_chances}
        />

        <StatLine
          label="Blocks"
          value={stats.defender_blocks}
        />

        <StatLine
          label="GK Saves"
          value={stats.goalkeeper_saves}
        />

        <StatLine
          label="Corners"
          value={stats.corners}
        />

        <StatLine
          label="Yellow Cards"
          value={stats.yellow_cards}
        />

        <StatLine
          label="Red Cards"
          value={stats.red_cards}
        />
      </div>
    </div>
  );
}

import { StatLine } from "@/components/ui/card";
