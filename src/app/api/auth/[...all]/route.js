import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

function handle(request) {
  return toNextJsHandler(getAuth()).GET(request);
}

export { handle as GET, handle as POST };
