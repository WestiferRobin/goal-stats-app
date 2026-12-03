"use client";
import { useId } from "react";
import { Select } from "@/components/ui/form-controls";
import type { TeamsViewController } from "../hooks/use-teams";

type Props = Pick<TeamsViewController, "teams" | "team1Id" | "setTeam1Id" | "team2Id" | "setTeam2Id" | "setHistoryOffset" | "resetInsights">;
export function TeamSelection({ teams, team1Id, setTeam1Id, team2Id, setTeam2Id, setHistoryOffset, resetInsights }: Props) {
  const formId = useId();
  return (<section className="comparison-selectors">
    <h2 className="sr-only">
      Select{" "}
      <span className="text-pink-400">
        Teams
      </span>
    </h2>

    <p className="sr-only">
      Choose two teams to compare side by side.
    </p>

    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label htmlFor={`${formId}-team1`} className="mb-2 block text-sm font-semibold uppercase tracking-wide text-zinc-300">
          Team 1
        </label>

        <Select
          id={`${formId}-team1`} aria-label="Team 1"
          value={team1Id}
          onChange={(event) => {
            resetInsights(); setHistoryOffset(0); setTeam1Id(
              Number(event.target.value)
            );
          }}
          className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400"
        >
          {teams.map((team) => (
            <option
              key={team.team_id}
              value={team.team_id}
              disabled={
                team.team_id === team2Id
              }
            >
              {team.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label htmlFor={`${formId}-team2`} className="mb-2 block text-sm font-semibold uppercase tracking-wide text-zinc-300">
          Team 2
        </label>

        <Select
          id={`${formId}-team2`} aria-label="Team 2"
          value={team2Id}
          onChange={(event) => {
            resetInsights(); setHistoryOffset(0); setTeam2Id(
              Number(event.target.value)
            );
          }}
          className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400"
        >
          {teams.map((team) => (
            <option
              key={team.team_id}
              value={team.team_id}
              disabled={
                team.team_id === team1Id
              }
            >
              {team.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  </section>);
}
