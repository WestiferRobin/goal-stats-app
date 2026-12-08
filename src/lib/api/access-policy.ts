/** Shared browser/gateway classification; Flask independently enforces the same policy. */
export function requiresFootballSession(path: string, query: URLSearchParams) {
  if (path === "catalog/teams" || path === "catalog/competitions") return query.size > 0;
  if (path === "catalog/matches") {
    const defaults: Record<string, string> = {limit: "50", offset: "0"};
    return [...query.keys()].some(key => !Object.hasOwn(defaults, key) ||
      query.getAll(key).length !== 1 || query.get(key) !== defaults[key]);
  }
  return true;
}
