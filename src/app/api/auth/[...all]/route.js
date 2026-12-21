import { toNextJsHandler } from "better-auth/next-js";
import { getSessionCookie } from "better-auth/cookies";
import { getAuth } from "@/lib/auth";
import { browserAuthResponse } from "@/lib/auth-response";
import { isSessionConnectionError } from "@/lib/auth-session";

async function handle(request) {
  const path = new URL(request.url).pathname.replace(/\/+$/, "");
  if (request.method === "GET" && path === "/api/auth/get-session" && !getSessionCookie(request.headers)) {
    return Response.json(null, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const auth = await getAuth();
    return browserAuthResponse(request, await toNextJsHandler(auth).GET(request));
  } catch (error) {
    if (!isSessionConnectionError(error)) throw error;
    return Response.json({ message: "Authentication is temporarily unavailable. Try again." }, {
      status: 503, headers: { "Cache-Control": "no-store" },
    });
  }
}

export { handle as GET, handle as POST };
