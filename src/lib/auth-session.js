import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuth } from "./auth";
import { hasProfile, safeReturnTo } from "./auth-input";

export const getSession = cache(async () => {
  // Better Auth reads the clock while handling a session.
  await connection();
  const requestHeaders = await headers();
  return getAuth().api.getSession({ headers: requestHeaders, query: { disableCookieCache: true } });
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
