import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({ plugins: [jwtClient()] });

export async function getCurrentProfile() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Sign in to continue.");

  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/users/me", {
    headers: { Authorization: "Bearer " + data.token },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Your profile could not be loaded.");
  return response.json();
}
