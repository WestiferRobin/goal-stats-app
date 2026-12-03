"use client";
import { Card } from "@/components/ui/card";
import { PercentageBar } from "@/components/ui/percentage-bar";
import { type SavedPrediction as SnapshotRecord, type TeamStats } from "@/lib/football";
import { formatSavedDate as formatDate } from "@/lib/format/date";
import React from "react";
export function MomentumCard({
  team,
  value,
}: {
  team: string;
  value: number;
}) {
  const safeValue = Math.max(
    0,
    Math.min(
      100,
      Number(value)
    )
  );

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold">
          {team}
        </span>

        <strong className="text-xl text-pink-400">
          {safeValue.toFixed(1)}%
        </strong>
      </div>

      <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
        <PercentageBar value={safeValue} className="h-full rounded-full bg-pink-500" />
      </div>
    </div>
  );
}

export function TrendPanel({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card >
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-2xl font-semibold">
        {title}
      </h2>

      <p className="mt-2 text-sm text-zinc-400">
        {description}
      </p>

      <div className="mt-6">
        {children}
      </div>
    </Card>
  );
}

export function AnalyticsTeamCard({
  name,
  stats,
}: {
  name: string;
  stats: TeamStats;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <h3 className="text-2xl font-bold">
        {name}
      </h3>

      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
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

function ProbabilityHistoryValues({
  history,
  team1,
  team2,
}: {
  history: SnapshotRecord[];
  team1: string;
  team2: string;
}) {
  return (
    <div className="chart-history space-y-4" role="region" aria-label="Probability revision values" tabIndex={0}>
      {history.map(
        (snapshot, index) => {
          const probabilities =
            snapshot.output
              .probabilities;

          const team1Percent =
            probabilities.team1 *
            100;

          const drawPercent =
            probabilities.draw *
            100;

          const team2Percent =
            probabilities.team2 *
            100;

          return (
            <div
              key={`${snapshot.generated_at}-${index}`}
              className="rounded-xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">
                  {snapshot.input_snapshot.match_minute}

                  {snapshot.input_snapshot.extra_minute
                    ? `+${snapshot.input_snapshot.extra_minute}`
                    : ""}

                  &apos;
                </span>

                <span className="text-sm text-zinc-400">
                  {formatDate(
                    snapshot.generated_at
                  )}
                </span>
              </div>

              <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-white/10">
                <PercentageBar value={team1Percent} className="bg-pink-500" />

                <PercentageBar value={drawPercent} className="bg-zinc-400" />

                <PercentageBar value={team2Percent} className="bg-white" />
              </div>

              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <span>
                  {team1}:{" "}

                  <strong className="text-pink-400">
                    {team1Percent.toFixed(
                      1
                    )}
                    %
                  </strong>
                </span>

                <span>
                  Draw:{" "}

                  <strong>
                    {drawPercent.toFixed(
                      1
                    )}
                    %
                  </strong>
                </span>

                <span className="sm:text-right">
                  {team2}:{" "}

                  <strong>
                    {team2Percent.toFixed(
                      1
                    )}
                    %
                  </strong>
                </span>
              </div>
            </div>
          );
        }
      )}
    </div>
  );
}

export function PossessionHistory({
  history,
  team1,
  team2,
}: {
  history: SnapshotRecord[];
  team1: string;
  team2: string;
}) {
  return (
    <div className="chart-history space-y-4" role="region" aria-label="Prediction revision chart" tabIndex={0}>
      {history.map(
        (snapshot, index) => {
          const first =
            snapshot.input_snapshot.team1_possession;

          const second =
            snapshot.input_snapshot.team2_possession;

          return (
            <div
              key={`${snapshot.generated_at}-possession-${index}`}
            >
              <div className="flex items-center justify-between gap-4 text-sm">
                <span>
                  {snapshot.input_snapshot.match_minute}
                  &apos;
                </span>

                <span className="text-zinc-400">
                  {team1} {first}% ·{" "}
                  {team2} {second}%
                </span>
              </div>

              <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-white/10">
                <PercentageBar value={Math.max(
                  0,
                  Math.min(
                    100,
                    first
                  )
                )} className="bg-pink-500" />

                <PercentageBar value={Math.max(
                  0,
                  Math.min(
                    100,
                    second
                  )
                )} className="bg-white" />
              </div>
            </div>
          );
        }
      )}
    </div>
  );
}

export function ExpectedGoalsHistory({
  history,
  team1,
  team2,
}: {
  history: SnapshotRecord[];
  team1: string;
  team2: string;
}) {
  const usable =
    history.filter(
      (snapshot) =>
        snapshot.output
          .expected_goals_remaining !==
        undefined
    );

  if (usable.length === 0) {
    return <EmptyTrend />;
  }

  return (
    <div className="space-y-3">
      {usable.map(
        (snapshot, index) => {
          const xg =
            snapshot.output
              .expected_goals_remaining!;

          return (
            <div
              key={`${snapshot.generated_at}-xg-${index}`}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-lg border border-white/10 bg-white/5 px-4 py-3"
            >
              <span className="text-zinc-400">
                {snapshot.input_snapshot.match_minute}
                &apos;
              </span>

              <span className="text-sm">
                {team1}{" "}

                <strong className="text-pink-400">
                  {xg.team1.toFixed(2)}
                </strong>

                <span className="mx-2 text-zinc-500">
                  ·
                </span>

                {team2}{" "}

                <strong>
                  {xg.team2.toFixed(2)}
                </strong>
              </span>

              <span className="text-xs text-zinc-500">
                xG
              </span>
            </div>
          );
        }
      )}
    </div>
  );
}

export function SnapshotRow({
  snapshot,
}: {
  snapshot: SnapshotRecord;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-400">
            {formatDate(
              snapshot.generated_at
            )}
          </p>

          <p className="mt-1 text-lg font-bold">
            {snapshot.input_snapshot.team1_name}{" "}
            {snapshot.input_snapshot.team1_goals}

            <span className="mx-2 text-zinc-500">
              –
            </span>

            {snapshot.input_snapshot.team2_goals}{" "}
            {snapshot.input_snapshot.team2_name}
          </p>
        </div>

        <div className="rounded-lg border border-pink-400/20 bg-pink-500/10 px-4 py-2 font-semibold text-pink-300">
          {snapshot.input_snapshot.match_minute}

          {snapshot.input_snapshot.extra_minute
            ? `+${snapshot.input_snapshot.extra_minute}`
            : ""}

          &apos;
        </div>
      </div>
    </div>
  );
}

export function EmptyTrend() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-zinc-400">
      Save multiple predictions to
      build this trend.
    </div>
  );
}

export { formatSavedDate as formatDate } from "@/lib/format/date";

/** Plot the supplied generation-ordered page; positions never imply match-minute order. */
export function ProbabilityHistory({history,team1,team2}:{history:SnapshotRecord[];team1:string;team2:string}) {
 const id=React.useId();
 const x=(index:number)=>history.length===1?350:60+index*580/(history.length-1);
 const y=(fraction:number)=>190-fraction*160;
 const series=[{key:"team1",label:team1,color:"#f5a1c6",dash:undefined},{key:"draw",label:"Draw",color:"#b6c5db",dash:"7 4"},{key:"team2",label:team2,color:"#83c8df",dash:"2 4"}] as const;
 return <div className="probability-line-chart" role="region" aria-label="Prediction revision chart" tabIndex={0}>
  <p className="chart-legend">{series.map(line=><span key={line.key}>{line.label} · {line.key==="team1"?"solid":line.key==="draw"?"dashed":"dotted"}</span>)}<span>Ordered by generation time</span></p>
  <svg viewBox="0 0 700 235" role="img" aria-labelledby={`${id}-title ${id}-description`}><title id={`${id}-title`}>Outcome probabilities across {history.length} saved revisions</title><desc id={`${id}-description`}>Percentage scale from 0 to 100. Revisions follow prediction generation time on the current page, not match-minute order. Exact values, dates and minutes are available below.</desc>
   {[0,25,50,75,100].map(value=><g key={value}><line x1="60" x2="660" y1={y(value/100)} y2={y(value/100)} stroke="#29384d"/><text x="44" y={y(value/100)+4} textAnchor="end">{value}</text></g>)}
   {series.map(line=><g key={line.key}><polyline fill="none" stroke={line.color} strokeWidth="2.5" strokeDasharray={line.dash} points={history.map((row,i)=>`${x(i)},${y(row.output.probabilities[line.key])}`).join(" ")}/>{history.map((row,i)=><circle key={row.prediction_id} cx={x(i)} cy={y(row.output.probabilities[line.key])} r="3" fill={line.color}><title>{line.label}: {(row.output.probabilities[line.key]*100).toFixed(1)}% · {formatDate(row.generated_at)} · Minute {row.input_snapshot.match_minute}</title></circle>)}</g>)}
   {history.map((row,i)=>history.length<=6||i===0||i===history.length-1?<text key={row.prediction_id} x={x(i)} y="220" textAnchor="middle">Revision {i+1}</text>:null)}
  </svg>
  <details><summary>Exact revision probabilities, dates and match minutes</summary><ProbabilityHistoryValues history={history} team1={team1} team2={team2}/></details>
 </div>;
}
