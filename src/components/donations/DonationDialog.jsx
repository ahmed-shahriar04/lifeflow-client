"use client";

import { useId, useRef, useState } from "react";
import Button from "@/components/ui/Button";

export default function DonationDialog({ trigger, title, confirm, onConfirm, children, variant = "outline", cancelLabel = "Back" }) {
  const dialog = useRef(null);
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const label = useId();

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const fields = new FormData(event.currentTarget);
    inFlight.current = true;
    setError("");
    setBusy(true);
    try {
      await onConfirm(fields);
      dialog.current?.close();
    } catch (failure) {
      setError(failure.message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant={variant} onClick={() => {
        setError("");
        dialog.current.showModal();
      }}>{trigger}</Button>
      <dialog ref={dialog} className="modal" aria-labelledby={label} onCancel={(event) => {
        if (inFlight.current) event.preventDefault();
      }}>
        <div className="modal-box max-h-[calc(100dvh-2rem)] overflow-y-auto wrap-anywhere bg-base-200">
          <h2 id={label} className="text-lg font-extrabold">{title}</h2>
          <form onSubmit={submit}>
            <div className="mt-3 space-y-3">{children}</div>
            {error && <p role="alert" className="auth-error mt-4">{error}</p>}
            <div className="modal-action flex flex-wrap">
              <Button variant="outline" disabled={busy} onClick={() => dialog.current.close()}>{cancelLabel}</Button>
              <Button type="submit" loading={busy}>{confirm}</Button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
