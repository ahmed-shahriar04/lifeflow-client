"use client";

import { useId, useRef, useState } from "react";
import DonationDetails from "./DonationDetails";

export default function RequestDetailsDialog({ id, user, children = "View", className = "btn btn-outline" }) {
  const dialog = useRef(null);
  const label = useId();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => {
        dialog.current.showModal();
        setOpen(true);
      }}>{children}</button>
      <dialog ref={dialog} className="modal" aria-labelledby={label} onClose={() => setOpen(false)}>
        <div className="modal-box workspace-popup max-w-3xl">
          <header className="mb-4 flex items-center justify-between gap-3">
            <h2 id={label} className="text-lg font-bold">Donation request</h2>
            <form method="dialog"><button className="btn btn-sm btn-outline">Close</button></form>
          </header>
          {open && <DonationDetails id={id} user={user} inDialog />}
        </div>
      </dialog>
    </>
  );
}
