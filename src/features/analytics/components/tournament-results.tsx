"use client";
import { Table } from "@/components/ui/table";
import type { TournamentPanelController } from "../hooks/use-tournament";

type Props = Pick<TournamentPanelController, "result">;
export function TournamentResults({ result }: Props) {
  return (<>
    {result && <div className="mt-8 space-y-4" aria-live="polite">
      <h3 className="text-2xl font-bold">Hypothetical Monte Carlo simulation results</h3>
      <p>Simulation model: {result.data.model_version ?? "Not provided by this backend"}</p>
      <p>Simulations executed: {result.data.simulations.toLocaleString()} · Random seed used: {result.data.seed}</p>
      <p>Most likely champion: {result.data.predicted_champion} (team #{result.data.predicted_champion_id})</p>
      <p>Most common final: {result.data.most_common_final ? `${result.data.most_common_final.team1} vs ${result.data.most_common_final.team2} (${result.data.most_common_final.probability.toFixed(2)}%)` : "Unavailable"}</p>
      <p>Executed bracket: {result.request.teams.map((team, i) => `Slot ${i + 1}: ${result.data.results.find(row => row.team_id === team.team_id)!.team}`).join(" · ")}</p>
      <div className="data-table-scroll" role="region" aria-label="Tournament advancement probabilities" tabIndex={0}><Table className="w-full min-w-[580px] text-left">
        <caption className="text-left text-zinc-300">Advancement probabilities (%), conditional on the entered assumptions</caption>
        <thead><tr>{["Team", "FIFA rank", "Semifinal", "Final", "Champion"].map(label => <th scope="col" key={label} className="p-3">{label}</th>)}</tr></thead>
        <tbody>{result.data.results.map(row => <tr key={row.team_id} className="border-t border-white/10"><th scope="row" className="p-3">{row.team}</th><td className="p-3">{row.fifa_rank === null ? "Unavailable" : `#${row.fifa_rank}`}</td>{[row.semifinal_probability, row.final_probability, row.champion_probability].map((p, i) => <td key={i} className="p-3">{p.toFixed(2)}%</td>)}</tr>)}</tbody>
      </Table></div>
    </div>}
  </>);
}
