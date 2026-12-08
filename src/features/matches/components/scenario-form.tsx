"use client";
import { useEffect, useId, useRef } from "react";
import { PercentageBar } from "@/components/ui/percentage-bar";
import { Feedback } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { strengthFields, type StrengthKey } from "@/lib/football";
import type { MatchesViewController } from "../hooks/use-matches";
import { StatInput } from "./scenario-fields";

type Props = Pick<MatchesViewController, "strengths" | "setStrengths" | "savedScenario" | "scenarioLoading" | "patchUncertain" | "teams" | "team1Id" | "setTeam1Id" | "team2Id" | "setTeam2Id" | "minute" | "setMinute" | "team1Score" | "setTeam1Score" | "team2Score" | "setTeam2Score" | "team1Possession" | "setTeam1Possession" | "team2Possession" | "setTeam2Possession" | "team1TotalShots" | "setTeam1TotalShots" | "team2TotalShots" | "setTeam2TotalShots" | "team1ShotsOnTarget" | "setTeam1ShotsOnTarget" | "team2ShotsOnTarget" | "setTeam2ShotsOnTarget" | "team1BigChances" | "setTeam1BigChances" | "team2BigChances" | "setTeam2BigChances" | "team1DefenderBlocks" | "setTeam1DefenderBlocks" | "team2DefenderBlocks" | "setTeam2DefenderBlocks" | "team1GoalkeeperSaves" | "setTeam1GoalkeeperSaves" | "team2GoalkeeperSaves" | "setTeam2GoalkeeperSaves" | "team1Corners" | "setTeam1Corners" | "team2Corners" | "setTeam2Corners" | "team1YellowCards" | "setTeam1YellowCards" | "team2YellowCards" | "setTeam2YellowCards" | "team1RedCards" | "setTeam1RedCards" | "team2RedCards" | "setTeam2RedCards" | "prediction" | "loading" | "error" | "team1" | "team2" | "catalogLoading" | "catalogError" | "resetForm" | "handleSubmit" | "updateScenario">;
export function ScenarioForm({
  strengths,
  setStrengths,
  savedScenario,
  scenarioLoading,
  patchUncertain,
  teams,
  team1Id,
  setTeam1Id,
  team2Id,
  setTeam2Id,
  minute,
  setMinute,
  team1Score,
  setTeam1Score,
  team2Score,
  setTeam2Score,
  team1Possession,
  setTeam1Possession,
  team2Possession,
  setTeam2Possession,
  team1TotalShots,
  setTeam1TotalShots,
  team2TotalShots,
  setTeam2TotalShots,
  team1ShotsOnTarget,
  setTeam1ShotsOnTarget,
  team2ShotsOnTarget,
  setTeam2ShotsOnTarget,
  team1BigChances,
  setTeam1BigChances,
  team2BigChances,
  setTeam2BigChances,
  team1DefenderBlocks,
  setTeam1DefenderBlocks,
  team2DefenderBlocks,
  setTeam2DefenderBlocks,
  team1GoalkeeperSaves,
  setTeam1GoalkeeperSaves,
  team2GoalkeeperSaves,
  setTeam2GoalkeeperSaves,
  team1Corners,
  setTeam1Corners,
  team2Corners,
  setTeam2Corners,
  team1YellowCards,
  setTeam1YellowCards,
  team2YellowCards,
  setTeam2YellowCards,
  team1RedCards,
  setTeam1RedCards,
  team2RedCards,
  setTeam2RedCards,
  loading,
  error,
  team1,
  team2,
  catalogLoading,
  catalogError,
  resetForm,
  handleSubmit,
  updateScenario,
}: Props) {
  const formId = useId();
  const errorId = `${formId}-error`;
  const moreStats = useRef<HTMLDetailsElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  return (<form onSubmit={handleSubmit} className="scenario-form scenario-builder" onInvalidCapture={event => { const input=event.target as HTMLElement; if (input.closest("details") && moreStats.current) { moreStats.current.open=true; requestAnimationFrame(()=>input.focus()); } }}>
    <fieldset aria-describedby={error ? errorId : undefined} disabled={loading || scenarioLoading} className="contents">
      <section className="builder-teams">
        <h2 className="sr-only">
          Select <span className="text-pink-400">Teams</span>
        </h2>

        <p className="sr-only">
          Choose two different national teams to build your matchup.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-team1`} className="mb-2 block text-sm font-semibold uppercase tracking-wide text-zinc-300">
              Team 1
            </label>

            <Select
              id={`${formId}-team1`} aria-label="Team 1"
              aria-invalid={!!error && /teams|Team 1 and Team 2/.test(error)} aria-describedby={error ? errorId : undefined}
              value={team1Id}
              onChange={(event) => setTeam1Id(event.target.value ? Number(event.target.value) : "")}
              className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400"
            >
              <option value="">Select a team</option>

              {teams.map((team) => (
                <option key={team.team_id} value={team.team_id}>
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
              aria-invalid={!!error && /teams|Team 1 and Team 2/.test(error)} aria-describedby={error ? errorId : undefined}
              value={team2Id}
              onChange={(event) => setTeam2Id(event.target.value ? Number(event.target.value) : "")}
              className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400"
            >
              <option value="">Select a team</option>

              {teams.map((team) => (
                <option key={team.team_id} value={team.team_id}>
                  {team.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        
      </section>
<section className="builder-state">
        <h2 className="text-2xl font-semibold">
          Match <span className="text-pink-400">Scenario</span>
        </h2>

        <p className="sr-only">
          Enter the current minute and score of the match.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <StatInput
            label="Minute"
            errorId={error.includes("minute must") ? errorId : undefined}
            value={minute}
            setValue={setMinute}
            max={120}
          />

          <StatInput
            label={`${team1 || "Team 1"} Score`}
            value={team1Score}
            setValue={setTeam1Score}
          />

          <StatInput
            label={`${team2 || "Team 2"} Score`}
            value={team2Score}
            setValue={setTeam2Score}
          />
        </div>
      </section>
<section className="builder-strengths">
        <h2 className="text-2xl font-semibold">Hypothetical Team Strength Assumptions</h2>
        <p className="sr-only">Enter all ten assumptions from 0 to 100. These are hypothetical inputs, not historical ratings.</p>
        <div className="strength-rows">{(["team1", "team2"] as const).map((side, index) => <div key={side} className="strength-column"><h3>{index === 0 ? team1 || "Team 1" : team2 || "Team 2"}</h3>{strengthFields.map(f => { const key: StrengthKey = `${side}_${f}`, label = `Team ${index + 1} ${f.replace("_", " ")}`; return <label key={key} className="block font-medium text-zinc-200"><span aria-hidden="true">{f.replace("_", " ")}</span><Input aria-label={label} aria-describedby={error.includes("strength assumptions") ? errorId : undefined} aria-invalid={error.includes("strength assumptions") && (!strengths[key]?.trim() || !Number.isFinite(Number(strengths[key])) || Number(strengths[key]) < 0 || Number(strengths[key]) > 100)} type="number" min={0} max={100} step="any" required value={strengths[key] ?? ""} onChange={e => setStrengths(previous => ({ ...previous, [key]: e.target.value }))} className="w-full rounded-lg border border-white/20 bg-black/75 p-3 text-white outline-none transition focus:border-pink-400" /></label>; })}</div>)}</div>
      </section>
<section className="builder-stats">
        <h2 className="text-2xl font-semibold">
          Match <span className="text-pink-400">Statistics</span>
        </h2>

        <p className="sr-only">
          Add the current match statistics used by the prediction model.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <StatInput
            label={`${team1 || "Team 1"} Possession %`}
            errorId={error.includes("possession") ? errorId : undefined}
            value={team1Possession}
            setValue={setTeam1Possession}
            max={100}
          />

          <StatInput
            label={`${team2 || "Team 2"} Possession %`}
            errorId={error.includes("possession") ? errorId : undefined}
            value={team2Possession}
            setValue={setTeam2Possession}
            max={100}
          />

          <StatInput
            label={`${team1 || "Team 1"} Total Shots`}
            errorId={error.includes("Team 1 shots on target") ? errorId : undefined}
            value={team1TotalShots}
            setValue={setTeam1TotalShots}
          />

          <StatInput
            label={`${team2 || "Team 2"} Total Shots`}
            errorId={error.includes("Team 2 shots on target") ? errorId : undefined}
            value={team2TotalShots}
            setValue={setTeam2TotalShots}
          />

          <StatInput
            label={`${team1 || "Team 1"} Shots on Target`}
            errorId={error.includes("Team 1 shots on target") ? errorId : undefined}
            value={team1ShotsOnTarget}
            setValue={setTeam1ShotsOnTarget}
          />

          <StatInput
            label={`${team2 || "Team 2"} Shots on Target`}
            errorId={error.includes("Team 2 shots on target") ? errorId : undefined}
            value={team2ShotsOnTarget}
            setValue={setTeam2ShotsOnTarget}
          />

        </div>{Number.isFinite(team1Possession) && Number.isFinite(team2Possession) && team1Possession + team2Possession === 100 && <div className="signal-bar possession-preview" aria-hidden="true"><PercentageBar value={team1Possession}/></div>}<details ref={moreStats} className="builder-more"><summary>Big chances, blocks, saves, corners &amp; discipline <span>Expand all statistics</span></summary><div className="additional-statistics">
          <StatInput
            label={`${team1 || "Team 1"} Big Chances`}
            value={team1BigChances}
            setValue={setTeam1BigChances}
          />

          <StatInput
            label={`${team2 || "Team 2"} Big Chances`}
            value={team2BigChances}
            setValue={setTeam2BigChances}
          />

          <StatInput
            label={`${team1 || "Team 1"} Defender Blocks`}
            value={team1DefenderBlocks}
            setValue={setTeam1DefenderBlocks}
          />

          <StatInput
            label={`${team2 || "Team 2"} Defender Blocks`}
            value={team2DefenderBlocks}
            setValue={setTeam2DefenderBlocks}
          />

          <StatInput
            label={`${team1 || "Team 1"} Goalkeeper Saves`}
            value={team1GoalkeeperSaves}
            setValue={setTeam1GoalkeeperSaves}
          />

          <StatInput
            label={`${team2 || "Team 2"} Goalkeeper Saves`}
            value={team2GoalkeeperSaves}
            setValue={setTeam2GoalkeeperSaves}
          />

          <StatInput
            label={`${team1 || "Team 1"} Corners`}
            value={team1Corners}
            setValue={setTeam1Corners}
          />

          <StatInput
            label={`${team2 || "Team 2"} Corners`}
            value={team2Corners}
            setValue={setTeam2Corners}
          />

          <StatInput
            label={`${team1 || "Team 1"} Yellow Cards`}
            value={team1YellowCards}
            setValue={setTeam1YellowCards}
          />

          <StatInput
            label={`${team2 || "Team 2"} Yellow Cards`}
            value={team2YellowCards}
            setValue={setTeam2YellowCards}
          />

          <StatInput
            label={`${team1 || "Team 1"} Red Cards`}
            value={team1RedCards}
            setValue={setTeam1RedCards}
            max={11}
          />

          <StatInput
            label={`${team2 || "Team 2"} Red Cards`}
            value={team2RedCards}
            setValue={setTeam2RedCards}
            max={11}
          />
        </div></details>
      </section>

      {loading && <Feedback>Calculating or saving scenario...</Feedback>}
      {error && (
        <Feedback role="alert" id={errorId} ref={errorRef} tabIndex={-1} className="rounded-xl border border-red-400/30 bg-red-500/20 p-4 font-medium text-red-200">
          {error}
        </Feedback>
      )}

      <div className="builder-actions"><p>Previewing does not save records.</p>
        {savedScenario && <Button type="button" disabled={loading || patchUncertain || catalogLoading || !!catalogError || teams.length < 2} onClick={() => void updateScenario()} className="rounded-xl border border-white/20 bg-black/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10 disabled:opacity-50">Save scenario changes</Button>}
        <Button
          type="submit"
          disabled={loading || catalogLoading || !!catalogError || teams.length < 2}
          className="rounded-xl goalstats-primary px-6 py-3 font-semibold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating Preview..." : "Generate Preview →"}
        </Button>

        <Button
          type="button"
          onClick={resetForm}
          disabled={loading}
          className="rounded-xl border border-white/20 bg-black/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
        >
          Reset
        </Button>
      </div>
    </fieldset>
  </form>);
}
