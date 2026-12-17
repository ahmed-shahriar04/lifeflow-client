import { authClient } from "./auth-client";

const origin = process.env.NEXT_PUBLIC_API_URL;

export async function donationApi(path = "", { method = "GET", body, updatedAt, signal } = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Sign in to continue.");

  const headers = { Authorization: "Bearer " + data.token };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (updatedAt) headers["If-Match"] = JSON.stringify(updatedAt);

  const timeout = AbortSignal.timeout(8000);
  const response = await fetch(origin + "/api/donation-requests" + path, {
    method, headers, signal: signal ? AbortSignal.any([signal, timeout]) : timeout, cache: "no-store",
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problem?.message || "The request could not be completed.", { cause: response.status });
  }

  return response.status === 204 ? null : response.json();
}
