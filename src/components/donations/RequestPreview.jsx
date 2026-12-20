"use client";

import { useId, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faXmark } from "@fortawesome/free-solid-svg-icons";
import { authClient } from "@/lib/auth-client";
import DonationDetails from "./DonationDetails";

function PreviewContent({ requestId, onConfirmed }) {
  const { data: session } = authClient.useSession();
  return <DonationDetails id={requestId} user={session?.user} inModal onConfirmed={onConfirmed} />;
}

export default function RequestPreview({ request, children = "View Details", className = "btn btn-outline",
  arrow = false, onConfirmed }) {
  const dialog = useRef(null);
  const confirmed = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const heading = useId();

  return (
    <>
      <button type="button" aria-haspopup="dialog" className={className}
        aria-label={"View details for " + request.recipientName}
        onClick={() => {
          confirmed.current = false;
          dialog.current.showModal();
          setIsOpen(true);
        }}>
        {children}
        {arrow && <span aria-hidden="true"><FontAwesomeIcon icon={faArrowRight} /></span>}
      </button>
      <dialog ref={dialog} className="modal" aria-labelledby={heading} onClose={() => {
        setIsOpen(false);
        if (confirmed.current) onConfirmed?.();
      }}>
        <div className="modal-box relative max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-3xl overflow-y-auto bg-base-200 p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id={heading} className="text-xl font-extrabold">Blood donation request</h2>
            <button type="button" className="btn btn-ghost btn-square shrink-0" aria-label="Close request details"
              onClick={() => dialog.current.close()}><FontAwesomeIcon icon={faXmark} aria-hidden="true" /></button>
          </div>
          {isOpen && <PreviewContent requestId={request.id} onConfirmed={() => { confirmed.current = true; }} />}
        </div>
      </dialog>
    </>
  );
}
