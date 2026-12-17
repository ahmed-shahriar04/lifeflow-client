"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { bloodGroups } from "@/lib/auth-input";
import Button from "@/components/ui/Button";
import PasswordField from "./PasswordField";
import LocationFields from "./LocationFields";
import DonorVisibilityField from "./DonorVisibilityField";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];

async function uploadAvatar(file) {
  if (!file?.size) return undefined;
  if (file.size > 2 * 1024 * 1024 || !imageTypes.includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image up to 2 MB.");
  }
  const result = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/uploads/avatar", {
    method: "POST", headers: { "Content-Type": file.type }, body: file,
  });
  if (!result.ok) {
    if (result.status === 429) throw new Error("Too many uploads. Try again later.");
    if (result.status === 400 || result.status === 413 || result.status === 415) {
      throw new Error("Choose a readable JPEG, PNG, or WebP image up to 2 MB.");
    }
    throw new Error("Avatar upload is temporarily unavailable. Try again.");
  }
  return (await result.json()).image;
}

export default function ProfileForm({ register = false, hasAvatar = false, next = "/dashboard" }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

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

    setError("");
    if (register && name.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (register && password !== confirmPassword) {
      setError("Passwords must match.");
      return;
    }
    if (!bloodGroup || !district || !upazila) {
      setError("Select a blood group, district, and upazila.");
      return;
    }
    busy.current = true;
    setPending(true);

    try {
      const image = await uploadAvatar(form.get("avatar"));
      const profile = {
        bloodGroup, district, upazila, donorSearchVisible: form.get("donorSearchVisible") === "on",
        ...(image ? { image } : {}),
      };
      const result = register
        ? await authClient.signUp.email({
          ...profile, name, email: form.get("email"), password, confirmPassword, callbackURL: next,
        })
        : await authClient.updateUser(profile);

      if (result.error) {
        const message = result.error.status === 429 ? "Too many attempts. Try again later."
          : register ? "Registration could not be completed. Check your details or try signing in."
            : "Your profile could not be saved. Check your details and try again.";
        throw new Error(message);
      }

      router.replace(next);
      router.refresh();
    } catch (error) {
      setError(error instanceof TypeError ? "Unable to connect. Try again." : error.message);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        {register && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="auth-label">Full name</label>
              <input className="input auth-control" id="name" name="name" minLength={2} maxLength={80} autoComplete="name" required />
            </div>
            <div>
              <label htmlFor="email" className="auth-label">Email</label>
              <input className="input auth-control" id="email" name="email" type="email" maxLength={254} autoComplete="email" required />
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bloodGroup" className="auth-label">Blood group</label>
            <select className="select auth-control" id="bloodGroup" name="bloodGroup" defaultValue="" required>
              <option value="">Select blood group</option>
              {bloodGroups.map((group) => <option key={group}>{group}</option>)}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="avatar" className="auth-label">Avatar {hasAvatar && "(optional)"}</label>
            <input className="file-input auth-control" id="avatar" name="avatar" type="file"
              accept="image/jpeg,image/png,image/webp" aria-describedby="avatar-help" required={!hasAvatar} />
            <p id="avatar-help" className="mt-1 text-xs text-secondary">JPEG, PNG, or WebP. Up to 2 MB.</p>
          </div>
        </div>
        <LocationFields />
        <DonorVisibilityField />
        {register && (
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordField register />
            <PasswordField name="confirmPassword" label="Confirm password" register />
            <p className="-mt-2 text-xs text-secondary sm:col-span-2">Use at least 8 characters.</p>
          </div>
        )}
      </fieldset>
      {error && <p role="alert" className="auth-error">{error}</p>}
      <Button type="submit" loading={pending}>{register ? "Create account" : "Save profile"}</Button>
    </form>
  );
}
