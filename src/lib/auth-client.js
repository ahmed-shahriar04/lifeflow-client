import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({ plugins: [jwtClient()] });

async function profileRequest(method, body) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Sign in to continue.");

  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/users/me", {
    method, cache: "no-store", signal: AbortSignal.timeout(15000),
    headers: { Authorization: "Bearer " + data.token, ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problem?.message || "Your profile could not be loaded.");
  }
  return response.json();
}

export const getCurrentProfile = () => profileRequest("GET");
export const updateCurrentProfile = (profile) => profileRequest("PATCH", profile);
