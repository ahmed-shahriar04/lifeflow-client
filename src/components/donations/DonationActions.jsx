"use client";

import Link from "next/link";
import { donationApi } from "@/lib/donation-api";
import RequestDetailsDialog from "./RequestDetailsDialog";
import DonationDialog from "./DonationDialog";

export default function DonationActions({ row, onChange, preview }) {
  const path = "/" + row.id;
  const { actions, updatedAt } = row;

  async function change(status) {
    await donationApi(path + "/status", { method: "PATCH", updatedAt, body: { status } });
    onChange(status === "done" ? "Donation marked done." : "Donation canceled.", status);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {preview ? <RequestDetailsDialog id={row.id} /> :
        <Link href={"/blood-donation-requests/" + encodeURIComponent(row.id)} className="btn btn-outline">View</Link>}
      {actions.edit && <Link className="btn btn-outline" href={"/dashboard/edit-donation-request/" + row.id}>Edit</Link>}
      {actions.remove && (
        <DonationDialog trigger="Delete" title="Delete donation request?" confirm="Delete request"
          onConfirm={async () => {
            await donationApi(path, { method: "DELETE", updatedAt });
            onChange("Donation request deleted.", null);
          }}>
          <p>This removes the request for {row.recipientName}.</p>
        </DonationDialog>
      )}
      {actions.changeStatus && row.status === "inprogress" && (
        <>
          <DonationDialog trigger="Done" title="Mark donation done?" confirm="Mark done" onConfirm={() => change("done")}>
            <p>Confirm that the donation for {row.recipientName} is complete.</p>
          </DonationDialog>
          <DonationDialog trigger="Cancel" title="Cancel donation?" confirm="Cancel donation" onConfirm={() => change("canceled")}>
            <p>Confirm cancellation of the donation for {row.recipientName}.</p>
          </DonationDialog>
        </>
      )}
    </div>
  );
}
