import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({ plugins: [jwtClient()] });

export async function authenticatedRequest(path, { method = "GET", body, signal, updatedAt } = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    const status = error?.status ?? 401;
    throw new Error(status === 401 ? "Sign in to continue." : "Authentication could not be verified. Try again.", { cause: status });
  }

  const timeout = AbortSignal.timeout(15000);
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api" + path, {
    method, cache: "no-store", signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    headers: {
      Authorization: "Bearer " + data.token,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(updatedAt ? { "If-Match": JSON.stringify(updatedAt) } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problem?.message || "The request could not be completed.", { cause: response.status });
  }
  return response.status === 204 ? null : response.json();
}

export const getCurrentProfile = () => authenticatedRequest("/users/me");
export const updateCurrentProfile = (profile) => authenticatedRequest("/users/me", { method: "PATCH", body: profile });
