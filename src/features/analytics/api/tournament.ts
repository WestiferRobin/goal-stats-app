import { footballJson as json } from "@/lib/api/browser-json";
import { decodeTournament, type TournamentRequest } from "../domain/tournament";
export { loadTeams as loadTournamentTeams } from "@/features/teams/api/teams-api";

export async function simulateTournament(request: TournamentRequest, signal: AbortSignal) {
  const data = await json("/api/football/competitions/simulate", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), signal,
  });
  return decodeTournament(data, request);
}
