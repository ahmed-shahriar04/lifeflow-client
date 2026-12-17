"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { authClient } from "@/lib/auth-client";
import Button from "@/components/ui/Button";
import PasswordField from "./PasswordField";

export default function LoginForm({ next, google }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  async function signIn(method, event) {
    event.preventDefault();
    if (busy.current) return;
    const input = method === "email" ? new FormData(event.currentTarget) : null;
    busy.current = true;
    setPending(method);
    setError("");
    try {
      const result = method === "email"
        ? await authClient.signIn.email({ email: input.get("email"), password: input.get("password"), callbackURL: next })
        : await authClient.signIn.social({
          provider: "google", callbackURL: next, errorCallbackURL: "/login?reason=oauth",
        });

      if (result.error) {
        const throttled = result.error.status === 429;
        throw new Error(throttled ? "Too many attempts. Wait a minute and try again."
          : method === "email" ? "Unable to sign in. Check your email and password."
            : "Google sign-in could not start. Try again.");
      }
      if (method === "google" && result.data?.url) return;
      router.replace(next);
      router.refresh();
    } catch (error) {
      setError(error instanceof TypeError ? "Unable to connect. Try again." : error.message);
    } finally {
      busy.current = false;
      setPending("");
    }
  }

  return (
    <form onSubmit={(event) => signIn("email", event)} className="space-y-4">
      <fieldset disabled={Boolean(pending)} className="min-w-0 space-y-4">
        <div>
          <label htmlFor="email" className="auth-label">Email</label>
          <input id="email" name="email" type="email" className="input auth-control" required autoComplete="email" maxLength={254} />
        </div>
        <PasswordField />
      </fieldset>
      {error && <p role="alert" className="auth-error">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={pending === "email"} disabled={Boolean(pending)}>Sign in</Button>
        {google && (
          <Button variant="outline" loading={pending === "google"} disabled={Boolean(pending)}
            onClick={(event) => signIn("google", event)}>
            <FontAwesomeIcon icon={faGoogle} /> Continue with Google
          </Button>
        )}
      </div>
    </form>
  );
}
