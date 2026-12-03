"use client";
import { Card } from "@/components/ui/card";
import { comparableRatings, type HistoryMatch, type Team } from "@/lib/football";
export function TeamCard({
  team,
  displayValue,
}: {
  team: Team;
  displayValue: (
    value: number | null | undefined
  ) => string;
}) {
  return (
    <div className="analysis-panel rounded-2xl border border-white/10 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-pink-400">
            Team Profile
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            {team.name}
          </h2>
        </div>

        <div className="rounded-xl border border-pink-400/20 bg-pink-500/10 px-4 py-3 text-center">
          <p className="text-xs uppercase tracking-widest text-pink-300">
            FIFA Rank
          </p>

          <p className="mt-1 text-2xl font-bold">
            {team.fifa_rank !== null &&
              team.fifa_rank !== undefined
              ? `#${team.fifa_rank}`
              : "—"}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <RatingBox
          label="Offense"
          value={displayValue(team.offense)}
        />

        <RatingBox
          label="Defense"
          value={displayValue(team.defense)}
        />

        <RatingBox
          label="Form"
          value={displayValue(team.form)}
        />

        <RatingBox
          label="FIFA Points"
          value={displayValue(team.fifa_points)}
        />
      </div>

      {team.ratings_metadata && <div className="mt-5 text-sm text-zinc-400">
        <p>Experimental GoalStats ratings · results through {team.ratings_metadata.cutoff}</p>
        <p>Model: {team.ratings_metadata.model}</p>
        <p>Latest team match: {team.ratings_metadata.evidence.last_match ?? "Unavailable"}</p>
        <p>Relative scores within this dated international cohort; not calibrated predictions.</p>
        {team.ratings_metadata.evidence.reason && <p>Some ratings lack sufficient recent match evidence.</p>}
      </div>}
      <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="text-sm text-zinc-400">
          FIFA ranking publication date
        </p>

        <p className="mt-1 font-semibold">
          {team.ranking_date ||
            "Ranking date unavailable"}
        </p>
        {team.ranking_source && <p className="mt-2 text-sm text-zinc-400">Source: FIFA/Coca-Cola Women’s World Ranking</p>}
        {team.ranking_status === "unranked" && <p>Not ranked in this release.</p>}
      </div>
    </div>
  );
}

export function RatingBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
      <p className="text-sm text-zinc-400">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-pink-400">
        {value}
      </p>
    </div>
  );
}

export function ComparisonRow({
  label,
  team1Value,
  team2Value,
}: {
  label: string;
  team1Value: string;
  team2Value: string;
}) {
  return (
    <div className="comparison-row grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-white/10 px-5 py-4 last:border-b-0">
      <strong className="text-left">
        {team1Value}
      </strong>

      <span className="text-center text-sm text-zinc-400">
        {label}
      </span>

      <strong className="text-right">
        {team2Value}
      </strong>
    </div>
  );
}

export function AdvantageCard({
  label,
  team1,
  team2,
  field,
}: {
  label: string;
  team1: Team;
  team2: Team;
  field:
  | "offense"
  | "defense"
  | "form"
  | "star_power"
  | "clutch";
}) {
  const first = team1[field];
  const second = team2[field];

  let result = comparableRatings(team1, team2) ? "Unavailable" : "Not comparable";

  if (
    comparableRatings(team1, team2) &&
    first !== null &&
    first !== undefined &&
    second !== null &&
    second !== undefined
  ) {
    if (first > second) {
      result = `${team1.name} +${Number((first - second).toFixed(2))}`;
    } else if (second > first) {
      result = `${team2.name} +${Number((second - first).toFixed(2))}`;
    } else {
      result = "Even";
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <p className="text-sm text-zinc-400">
        {label}
      </p>

      <p className="mt-2 text-xl font-bold text-pink-400">
        {result}
      </p>
    </div>
  );
}

export function MatchList({
  matches,
  emptyMessage,
}: {
  matches: HistoryMatch[];
  emptyMessage: string;
}) {
  if (matches.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-zinc-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="team-history-list overflow-auto rounded-xl border border-white/10" tabIndex={0} role="region" aria-label="Team historical match list">
      {matches.map((match) => (
        <div
          key={match.match_id}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-white/5 px-5 py-4 last:border-b-0"
        >
          <span className="font-semibold">
            {match.home_team_name}
            <span className="block text-sm text-zinc-400">{match.match_date} · {match.edition_label} · {match.competition_name}</span>
          </span>

          <span className="rounded-lg border border-pink-400/20 bg-pink-500/10 px-4 py-2 text-lg font-bold text-pink-300">
            {match.home_score}
            <span className="mx-2 text-zinc-500">
              –
            </span>
            {match.away_score}
          </span>

          <span className="font-semibold">
            {match.away_team_name}
          </span>
        </div>
      ))}
    </div>
  );
}

export function HistoryCard({
  teamName,
  matches,
  loading,
  failed,
  offset,
}: {
  teamName: string;
  matches: HistoryMatch[];
  loading: boolean;
  failed: boolean;
  offset: number;
}) {
  return (
    <Card >
      <p className="text-sm font-semibold uppercase tracking-widest text-pink-400">
        Team History
      </p>

      <h3 className="mt-2 text-2xl font-bold">
        {teamName}
      </h3>

      {loading ? (
        <p className="mt-5 text-zinc-400">
          Loading history...
        </p>
      ) : failed ? (
        <p className="mt-5 text-zinc-400">History could not be loaded. Use Refresh to retry.</p>
      ) : (
        <div className="mt-5">
          <MatchList
            matches={matches}
            emptyMessage={offset ? "No matches on this page. Use Previous history page to see earlier records." : `No imported match history is available for ${teamName}.`}
          />
        </div>
      )}
    </Card>
  );
}
