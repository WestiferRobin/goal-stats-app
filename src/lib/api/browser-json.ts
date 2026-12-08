import { footballRequest } from "@/features/auth/api/session-state";
export async function footballJson(url: string, options: RequestInit): Promise<unknown> {
  let response: Response;
  try { response = await footballRequest(url, { ...options, headers: { ...options.headers, "X-GoalStats-CSRF": "1" } }); }
  catch (error) {
    if (options.signal?.aborted) throw error;
    throw new Error("Football service is unavailable. Please try again.");
  }
  let data: unknown;
  try { data = await response.json(); }
  catch { throw new Error(response.ok ? "Invalid football service response." : "Football service could not complete the request. Please try again."); }
  if (!response.ok) {
    const detail = data && typeof data === "object" && "detail" in data && typeof data.detail === "string" ? data.detail : "Football service could not complete the request. Please try again.";
    throw new Error(detail);
  }
  return data;
}
