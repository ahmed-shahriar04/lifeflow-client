"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import PasswordField from "./PasswordField";
import { AuthPrimary, AuthPrivacy, beginGoogleSignIn, GoogleOption } from "./AuthActions";

export default function LoginForm({ next, google }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    function restore(event) {
      if (!event.persisted) return;
      busy.current = false;
      setPending("");
      setCompleted(false);
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  async function signIn(method, event) {
    event.preventDefault();
    if (busy.current) return;
    const input = method === "email" ? new FormData(event.currentTarget) : null;
    busy.current = true;
    setPending(method);
    setError("");
    let navigating = false;
    try {
      if (method === "google") {
        await beginGoogleSignIn(next);
        navigating = true;
        return;
      }
      const result = await authClient.signIn.email({ email: input.get("email"), password: input.get("password"), callbackURL: next });
      if (result.error) {
        const throttled = result.error.status === 429;
        throw new Error(throttled ? "Too many attempts. Wait a minute and try again."
          : "Unable to sign in. Check your email and password.");
      }
      navigating = true;
      setCompleted(true);
      router.replace(next);
      router.refresh();
    } catch (error) {
      setError(error instanceof TypeError ? "Unable to connect. Try again." : error.message);
    } finally {
      if (!navigating) {
        busy.current = false;
        setPending("");
      }
    }
  }

  return (
    <>
      <GoogleOption enabled={google} loading={pending === "google"} disabled={Boolean(pending)}
        onClick={(event) => signIn("google", event)} />
      <form onSubmit={(event) => signIn("email", event)} className="space-y-4">
        <fieldset disabled={Boolean(pending)} className="min-w-0 space-y-4">
          <div data-auth-field>
            <label htmlFor="email" className="auth-label">Email address</label>
            <input id="email" name="email" type="email" className="input auth-control" required autoComplete="email" maxLength={254} />
          </div>
          <PasswordField />
        </fieldset>
        {error && <p role="alert" className="auth-error">{error}</p>}
        {completed && <p role="status" className="auth-privacy">Signed in successfully.</p>}
        <AuthPrimary loading={pending === "email"} pendingLabel="Logging in…" disabled={Boolean(pending)}>Log in</AuthPrimary>
        <AuthPrivacy />
      </form>
    </>
  );
}
