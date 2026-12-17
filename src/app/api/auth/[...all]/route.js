import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { browserAuthResponse } from "@/lib/auth-response";

async function handle(request) {
  return browserAuthResponse(request, await toNextJsHandler(getAuth()).GET(request));
}

export { handle as GET, handle as POST };
