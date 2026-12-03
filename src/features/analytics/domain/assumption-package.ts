import { buildBacktestRequest, type Draft } from "./backtesting";

/** Decode the existing explicit package format; no inferred/default rating values. */
export function parseAssumptionPackage(text: string, draft: Draft): Draft {
  const value = JSON.parse(text);
  if (!value || typeof value.assumption_package_id !== "string" || !Array.isArray(value.assumptions)) {
    throw new Error("Expected a named assumption package and an assumptions array.");
  }
  const assumptions = value.assumptions.map((a: Record<string, unknown>) => {
    if (!a || typeof a.match_key !== "string" || typeof a.team_id !== "number" || typeof a.star_power !== "number" || typeof a.clutch !== "number") {
      throw new Error("Every assumption requires explicit numeric ratings and participant identity.");
    }
    return { match_key: a.match_key, team_id: a.team_id, star_power: String(a.star_power), clutch: String(a.clutch) };
  });
  const next = { ...draft, packageId: value.assumption_package_id, assumptions };
  buildBacktestRequest(next);
  return next;
}
