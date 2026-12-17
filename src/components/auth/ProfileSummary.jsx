"use client";

import { useEffect, useState } from "react";
import { getCurrentProfile } from "@/lib/auth-client";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ProfileSummary() {
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    getCurrentProfile().then((profile) => {
      if (active) setResult({ profile });
    }).catch(() => {
      if (active) setResult({ error: true });
    });
    return () => { active = false; };
  }, []);

  if (!result) return <LoadingSpinner label="Loading profile" />;
  if (result.error) return <p role="alert" className="auth-error">Unable to load your profile. Reload to try again.</p>;

  const { name, email, bloodGroup, role } = result.profile;
  return (
    <dl className="grid max-w-lg gap-4 rounded-box border border-base-300 bg-base-200 p-5 sm:grid-cols-2">
      <div><dt className="auth-label">Name</dt><dd className="break-words">{name}</dd></div>
      <div className="min-w-0"><dt className="auth-label">Email</dt><dd className="break-all">{email}</dd></div>
      <div><dt className="auth-label">Blood group</dt><dd>{bloodGroup}</dd></div>
      <div><dt className="auth-label">Role</dt><dd className="capitalize">{role}</dd></div>
    </dl>
  );
}
