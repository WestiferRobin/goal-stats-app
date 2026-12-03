"use client";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";
import { Select } from "@/components/ui/form-controls";
import type { MatchesViewController } from "../hooks/use-matches";

type Props = Pick<MatchesViewController, "teams" | "competitions" | "catalogLoading" | "catalogError" | "matches" | "matchesLoading" | "matchesError" | "filters" | "setFilters" | "pageSize" | "competitionLoading" | "competitionError" | "retryTeams" | "retryCompetitions" | "retryMatches">;
export function HistoricalMatches({ teams, competitions, catalogLoading, catalogError, matches, matchesLoading, matchesError, filters, setFilters, pageSize, competitionLoading, competitionError, retryTeams, retryCompetitions, retryMatches }: Props) {
  return (<section className="analysis-panel mt-8 rounded-2xl border border-white/15 p-6" aria-label="Historical matches">
    <h2 className="text-2xl font-semibold">Historical <span className="text-pink-400">Matches</span></h2>
    <p className="mt-2 text-sm text-zinc-400">Verified Women&apos;s World Cup results, oldest first. Final scores include extra time and exclude shootouts. Browsing does not change your hypothetical match inputs.</p>
    {(catalogLoading || competitionLoading) && <Feedback role="status" className="mt-4 text-zinc-300">Loading catalog...</Feedback>}
    {catalogError && <><Feedback role="alert">{catalogError}</Feedback><Button type="button" onClick={retryTeams} disabled={catalogLoading}>Retry teams</Button></>}
    {competitionError && <><Feedback role="alert">{competitionError}</Feedback><Button type="button" onClick={retryCompetitions} disabled={competitionLoading}>Retry competitions</Button></>}
    {!catalogLoading && !catalogError && teams.length === 0 && <Feedback role="status">No teams are available.</Feedback>}
    {!competitionLoading && !competitionError && competitions.length === 0 && <Feedback role="status">No competition editions are available.</Feedback>}
    <div className="mt-5 grid gap-4 md:grid-cols-2">
      <label>Competition edition
        <Select aria-label="Competition edition" value={filters.competition} disabled={competitionLoading || !!competitionError}
          onChange={event => setFilters(previous => ({ ...previous, competition: event.target.value, offset: 0 }))}
          className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400">
          <option value="">All editions</option>
          {competitions.map(competition => <option key={competition.competition_id} value={competition.competition_id}>{competition.name} · {competition.edition_label}</option>)}
        </Select>
      </label>
      <label>Historical team
        <Select aria-label="Historical team" value={filters.team} disabled={catalogLoading || !!catalogError}
          onChange={event => setFilters(previous => ({ ...previous, team: event.target.value, offset: 0 }))}
          className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400">
          <option value="">All teams</option>
          {teams.map(team => <option key={team.team_id} value={team.team_id}>{team.name}</option>)}
        </Select>
      </label>
    </div>
    {matchesLoading && <Feedback role="status" className="mt-4 text-zinc-300">Loading historical matches...</Feedback>}
    {matchesError && <><Feedback role="alert" className="mt-4 text-red-200">{matchesError}</Feedback><Button type="button" onClick={retryMatches} disabled={matchesLoading}>Retry historical matches</Button></>}
    {!matchesLoading && !matchesError && matches.length === 0 && <Feedback role="status" className="mt-4 text-zinc-300">No historical matches on this page. Adjust filters or return to the previous page.</Feedback>}
    {!matchesLoading && !matchesError && <ul className="match-results-list mt-5" tabIndex={0} aria-label="Historical match results">
      {matches.map(match => <li key={match.match_id} className="rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="text-sm text-zinc-400">{match.match_date} · {match.edition_label} · {[match.city, match.country].filter(Boolean).join(", ")}</p>
        <p className="font-semibold">{match.home_team_name} {match.home_score} – {match.away_score} {match.away_team_name}</p>
      </li>)}
    </ul>}
    <div className="mt-5 flex flex-wrap items-center gap-4">
      <Button type="button" disabled={matchesLoading || filters.offset === 0} onClick={() => setFilters(previous => ({ ...previous, offset: Math.max(0, previous.offset - pageSize) }))} className="rounded-lg border border-white/20 px-4 py-2 disabled:opacity-50">Previous page</Button>
      <span>Page {filters.offset / pageSize + 1}</span>
      <Button type="button" disabled={matchesLoading || !!matchesError || matches.length < pageSize} onClick={() => setFilters(previous => ({ ...previous, offset: previous.offset + pageSize }))} className="rounded-lg border border-white/20 px-4 py-2 disabled:opacity-50">Next page</Button>
    </div>
  </section>);
}
