import type { BacktestResult } from "./backtesting";
export function assumptionPackageLabel(result: Pick<BacktestResult, "mode" | "assumption_package_id">) {
  return result.assumption_package_id ?? ({
    strict_historical: "None — strict historical evaluation",
    retrospective_replay: "None — retrospective replay uses pinned inputs",
    retrospective_assumptions: "Not provided",
  }[result.mode]);
}
