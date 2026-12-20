"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import Button from "@/components/ui/Button";

export default function LogoutButton({ onSuccess, destination = "/login" }) {
  const router = useRouter();
  const busy = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function logout() {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(false);
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error();
      onSuccess?.();
      router.replace(destination);
      router.refresh();
    } catch {
      setError(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return (
    <div>
      <Button variant="outline" loading={loading} onClick={logout}>Sign out</Button>
      {error && <p className="mt-2 text-sm" role="alert">Could not sign out. Try again.</p>}
    </div>
  );
}
