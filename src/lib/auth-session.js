import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";
import { hasProfile, safeReturnTo } from "./auth-input";

export const getSession = cache(async () => {
  // Wait for a request before initializing Better Auth during a prerender.
  const requestHeaders = await headers();
  return getAuth().api.getSession({ headers: requestHeaders });
});

export async function requireSession(returnTo, roles = []) {
  const destination = encodeURIComponent(safeReturnTo(returnTo));
  const session = await getSession();
  if (!session) redirect("/login?next=" + destination);
  const user = session.user;
  if (user.status !== "active" || !["donor", "volunteer", "admin"].includes(user.role)) {
    redirect("/login?reason=blocked");
  }
  if (!hasProfile(user)) redirect("/complete-profile?next=" + destination);
  if (roles.length && !roles.includes(user.role)) redirect("/dashboard?reason=access");
  return user;
}
