"use client";

import gsap from "gsap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faDroplet, faHandHoldingHeart } from "@fortawesome/free-solid-svg-icons";
import { workspaceCallback } from "@/lib/workspace-login";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import PasswordField from "./PasswordField";
import { AuthPrimary, AuthPrivacy, beginGoogleSignIn, GoogleOption } from "./AuthActions";

const workspaces = [
  ["donor", "Donor", "Give blood. Save lives.", faDroplet],
  ["volunteer", "Volunteer", "Support the community.", faHandHoldingHeart],
];

export default function LoginForm({ next, google, admin = false }) {
  const [role, setRole] = useState(admin ? "admin" : "donor");

  function selectRole(value, element) {
    setRole(value);
    setError("");
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(element, { scale: 0.96 }, { scale: 1, duration: 0.45, ease: "back.out(2.4)", overwrite: "auto", clearProps: "scale" });
    }
  }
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
        await beginGoogleSignIn(workspaceCallback(next, role));
        navigating = true;
        return;
      }
      const result = await authClient.signIn.email({ email: input.get("email"), password: input.get("password"), callbackURL: workspaceCallback(next, role) });
      if (result.error) {
        if (result.error.code === "WORKSPACE_MISMATCH") {
          throw new Error(admin ? "This account cannot access the admin workspace."
            : "This account does not have access to the selected workspace. Select the correct role and try again.");
        }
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
      {!admin && <fieldset disabled={Boolean(pending)} className="workspace-options">
        <legend className="auth-label">Choose your workspace</legend>
        <div className="grid grid-cols-2 gap-2 min-w-0">
          {workspaces.map(([value, label, description, icon]) => (
            <label key={value} className="workspace-option">
              <input type="radio" className="sr-only" name="workspace" value={value} checked={role === value}
                onChange={(event) => selectRole(value, event.currentTarget.closest("label"))} />
              <span className="flex items-center justify-between gap-2">
                <FontAwesomeIcon icon={icon} aria-hidden="true" />
                <FontAwesomeIcon icon={faCheck} aria-hidden="true" className="workspace-check" />
              </span>
              <strong>{label}</strong>
              <small>{description}</small>
            </label>
          ))}
        </div>
      </fieldset>}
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
        <AuthPrimary loading={pending === "email"} pendingLabel="Logging in…" disabled={Boolean(pending)}>{admin ? "Log in as Admin" : role === "donor" ? "Log in as Donor" : "Log in as Volunteer"}</AuthPrimary>
        {!admin && <AuthPrivacy />}
      </form>
    </>
  );
}
