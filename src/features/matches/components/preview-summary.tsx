"use client";
import type { MatchesViewController } from "../hooks/use-matches";
import { ProbabilityCard } from "./scenario-fields";

type Props = Pick<MatchesViewController, "prediction" | "team1" | "team2" | "percent">;
export function PreviewSummary({ prediction, percent }: Props) {
  return (<>
    {prediction && (
      <section className="analysis-panel mt-8 rounded-2xl border border-pink-400/30 p-6 shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-400">
          Prediction Result
        </p>

        <h2 className="mt-2 text-3xl font-bold">
          {prediction.team1}
          <span className="mx-3 text-zinc-500">vs</span>
          {prediction.team2}
        </h2>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <ProbabilityCard
            label={prediction.team1}
            value={percent(prediction.probabilities.team1)}
          />

          <ProbabilityCard
            label="Draw"
            value={percent(prediction.probabilities.draw)}
          />

          <ProbabilityCard
            label={prediction.team2}
            value={percent(prediction.probabilities.team2)}
          />
        </div>

        {prediction.most_likely_score && (
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm uppercase tracking-wider text-zinc-400">
              Most Likely Score
            </p>

            <p className="mt-1 text-2xl font-bold">
              {prediction.team1} {prediction.most_likely_score[0]}
              <span className="mx-3 text-zinc-500">–</span>
              {prediction.most_likely_score[1]} {prediction.team2}
            </p>
          </div>
        )}

        {prediction.expected_goals_remaining && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-zinc-400">
                {prediction.team1} Expected Goals Remaining
              </p>

              <p className="mt-1 text-2xl font-bold text-pink-400">
                {prediction.expected_goals_remaining.team1.toFixed(2)}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-zinc-400">
                {prediction.team2} Expected Goals Remaining
              </p>

              <p className="mt-1 text-2xl font-bold text-pink-400">
                {prediction.expected_goals_remaining.team2.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {prediction.confidence && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-zinc-400">Confidence</p>

            <p className="mt-1 text-xl font-bold">
              {prediction.confidence.label} —{" "}
              {prediction.confidence.percent.toFixed(1)}%
            </p>
          </div>
        )}

        {prediction.reasoning &&
          prediction.reasoning.length > 0 && (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="font-semibold text-pink-400">
                Prediction Reasoning
              </p>

              <ul className="mt-3 space-y-2 text-zinc-300">
                {prediction.reasoning.map((reason, index) => (
                  <li key={`${reason}-${index}`}>• {reason}</li>
                ))}
              </ul>
            </div>
          )}
      </section>
    )}
  </>);
}
