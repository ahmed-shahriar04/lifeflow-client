import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { authClient } from "@/lib/auth-client";

export async function beginGoogleSignIn(next) {
  const result = await authClient.signIn.social({
    provider: "google", callbackURL: next, errorCallbackURL: "/login?reason=oauth",
  });
  if (result.error?.status === 429) throw new Error("Too many attempts. Wait a minute and try again.");
  if (result.error || !result.data?.url) throw new Error("Google sign-in could not start. Try again.");
}

export function AuthPrimary({ children, loading, disabled, pendingLabel }) {
  return (
    <button type="submit" className="auth-primary" disabled={disabled || loading} aria-busy={loading || undefined}>
      {loading ? <LoadingSpinner label={pendingLabel} /> : children}
      <span className="auth-primary-arrow" aria-hidden="true"><FontAwesomeIcon icon={faArrowRight} /></span>
    </button>
  );
}

export function GoogleOption({ enabled, loading, disabled, onClick }) {
  if (!enabled) return null;
  return (
    <>
      <button type="button" className="auth-google" disabled={disabled || loading} aria-busy={loading || undefined} onClick={onClick}>
        {loading ? <LoadingSpinner label="Opening Google…" /> : (
          <><Image src="/images/google-g.png" alt="" width={20} height={20} />Continue with Google</>
        )}
      </button>
      <p className="auth-divider">or continue with email</p>
    </>
  );
}

export function AuthPrivacy() {
  return <p className="auth-privacy"><FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" /> Your email stays private in donor search.</p>;
}
