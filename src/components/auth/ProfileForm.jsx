"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import BloodGroupRadio from "@/components/ui/BloodGroupRadio";
import AvatarField, { avatarSizeLimit, avatarTypes } from "./AvatarField";
import PasswordField from "./PasswordField";
import LocationFields from "./LocationFields";
import DonorVisibilityField from "./DonorVisibilityField";
import { AuthPrimary, AuthPrivacy, beginGoogleSignIn, GoogleOption } from "./AuthActions";

async function uploadAvatar(file) {
  if (!file?.size) return undefined;
  if (file.size > avatarSizeLimit || !avatarTypes.includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image up to 1 MB.");
  }
  const result = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/uploads/avatar", {
    method: "POST", headers: { "Content-Type": file.type }, body: file,
  });
  if (!result.ok) {
    if (result.status === 429) throw new Error("Too many uploads. Try again later.");
    if (result.status === 400 || result.status === 413 || result.status === 415) {
      throw new Error("Choose a readable JPEG, PNG, or WebP image up to 1 MB.");
    }
    throw new Error("Avatar upload is temporarily unavailable. Try again.");
  }
  return (await result.json()).image;
}

export default function ProfileForm({ register = false, google = false, profile, next = "/dashboard" }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [completed, setCompleted] = useState(false);
  const showConsent = register || profile?.role === "donor";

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

  async function useGoogle() {
    if (busy.current) return;
    busy.current = true;
    setPending("google");
    setError("");
    try {
      await beginGoogleSignIn(next);
    } catch (failure) {
      busy.current = false;
      setPending("");
      setError(failure instanceof TypeError ? "Unable to connect. Try again." : failure.message);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;

    const form = new FormData(event.currentTarget);
    const name = form.get("name");
    const password = form.get("password");
    const confirmPassword = form.get("confirmPassword");
    const bloodGroup = form.get("bloodGroup");
    const district = form.get("district");
    const upazila = form.get("upazila");
    const file = form.get("avatar");

    setError("");
    setPasswordError("");
    if (register && name.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (register && password !== confirmPassword) {
      setPasswordError("Passwords must match.");
      event.currentTarget.elements.confirmPassword.focus();
      return;
    }
    if (!bloodGroup || !district || !upazila) {
      setError("Select a blood group, district, and upazila.");
      return;
    }
    busy.current = true;
    setPending(file?.size ? "upload" : "submit");
    let navigating = false;
    try {
      const image = await uploadAvatar(file);
      setPending("submit");
      const fields = {
        bloodGroup, district, upazila,
        ...(showConsent ? { donorSearchVisible: form.get("donorSearchVisible") === "on" } : {}),
        ...(image ? { image } : {}),
      };
      const result = register
        ? await authClient.signUp.email({
          ...fields, name, email: form.get("email"), password, confirmPassword, callbackURL: next,
        })
        : await authClient.updateUser(fields);

      if (result.error) {
        const message = result.error.status === 429 ? "Too many attempts. Try again later."
          : register ? "Registration could not be completed. Check your details or try logging in."
            : "Your profile could not be saved. Check your details and try again.";
        throw new Error(message);
      }

      navigating = true;
      setCompleted(true);
      router.replace(next);
      router.refresh();
    } catch (failure) {
      setError(failure instanceof TypeError ? "Unable to connect. Try again." : failure.message);
    } finally {
      if (!navigating) {
        busy.current = false;
        setPending("");
      }
    }
  }

  return (
    <>
      <GoogleOption enabled={register && google} loading={pending === "google"} disabled={Boolean(pending)} onClick={useGoogle} />
      <form onSubmit={submit} className="space-y-5">
        <fieldset disabled={Boolean(pending)} className="min-w-0 space-y-4">
          <AvatarField avatar={profile?.avatar} name={profile?.name} email={profile?.email} />
          {register && (
            <div className="grid gap-4 sm:grid-cols-2" data-auth-field>
              <div>
                <label htmlFor="name" className="auth-label">Full name</label>
                <input className="input auth-control" id="name" name="name" minLength={2} maxLength={80} autoComplete="name" required />
              </div>
              <div>
                <label htmlFor="email" className="auth-label">Email address</label>
                <input className="input auth-control" id="email" name="email" type="email" maxLength={254} autoComplete="email" required />
              </div>
            </div>
          )}
          <div data-auth-field>
            <BloodGroupRadio className="auth-blood" initial={profile?.bloodGroup} showCheck />
          </div>
          <div data-auth-field>
            <LocationFields initialDistrict={profile?.district} initialUpazila={profile?.upazila} />
          </div>
          {register && (
            <div className="grid gap-4 sm:grid-cols-2">
              <PasswordField register onChange={() => setPasswordError("")} />
              <PasswordField name="confirmPassword" label="Confirm password" register
                error={passwordError} onChange={() => setPasswordError("")} />
              <p className="-mt-2 text-xs text-secondary sm:col-span-2">Use at least 8 characters.</p>
            </div>
          )}
          {showConsent && <DonorVisibilityField editorial initial={profile?.donorSearchVisible === true} />}
        </fieldset>
        {error && <p role="alert" className="auth-error">{error}</p>}
        {completed && <p role="status" className="auth-privacy">{register ? "Account created." : "Profile completed."}</p>}
        <AuthPrimary loading={pending === "upload" || pending === "submit"} disabled={Boolean(pending)}
          pendingLabel={pending === "upload" ? "Uploading photo…" : register ? "Creating account…" : "Saving profile…"}>
          {register ? "Create Account" : "Complete Profile"}
        </AuthPrimary>
        <AuthPrivacy />
      </form>
    </>
  );
}
