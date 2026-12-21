"use client";

import { useLinkStatus } from "next/link";

export default function LinkProgress() {
  const { pending } = useLinkStatus();
  return <span className="link-progress" data-active={pending} role="status">
    {pending && <span className="sr-only">Loading page</span>}
  </span>;
}
