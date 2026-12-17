"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import LocationFields from "@/components/auth/LocationFields";
import Button from "@/components/ui/Button";
import { bloodGroups } from "@/lib/auth-input";
import { donationApi } from "@/lib/donation-api";

const fields = [
  ["recipientName", "Recipient name", 2, 100],
  ["hospitalName", "Hospital name", 2, 120],
  ["fullAddress", "Full address", 3, 250],
];

export default function DonationForm({ requester, existing }) {
  const router = useRouter();
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const { district, upazila, ...details } = values;
    if (!district || !upazila) {
      setError("Select a district and its upazila.");
      return;
    }

    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const result = await donationApi(existing ? "/" + existing.id : "", {
        method: existing ? "PATCH" : "POST",
        updatedAt: existing?.updatedAt,
        body: { ...details, recipientDistrict: district, recipientUpazila: upazila },
      });
      router.push("/blood-donation-requests/" + (existing?.id || result.id) + (existing ? "?saved=updated" : "?saved=created"));
      router.refresh();
    } catch (failure) {
      setError(failure.cause === 400
        ? "Check the recipient details, district and upazila, blood group, date, time, and request message."
        : failure.message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-3xl rounded-box border border-base-300 bg-base-200 p-4 sm:p-6">
      <fieldset disabled={saving} className="min-w-0 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="requester-name" className="auth-label">Requester name</label>
            <input id="requester-name" value={requester?.name ?? ""} readOnly className="input auth-control" />
          </div>
          <div className="min-w-0">
            <label htmlFor="requester-email" className="auth-label">Requester email</label>
            <input id="requester-email" value={requester?.email ?? ""} readOnly className="input auth-control" />
          </div>
        </div>
        {fields.map(([name, label, minLength, maxLength]) => (
          <div key={name}>
            <label htmlFor={name} className="auth-label">{label}</label>
            <input id={name} name={name} minLength={minLength} maxLength={maxLength}
              defaultValue={existing?.[name]} required className="input auth-control" />
          </div>
        ))}
        <LocationFields recipient initialDistrict={existing?.recipientDistrict} initialUpazila={existing?.recipientUpazila} />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="min-w-0">
            <label htmlFor="bloodGroup" className="auth-label">Blood group</label>
            <select id="bloodGroup" name="bloodGroup" defaultValue={existing?.bloodGroup ?? ""} required className="select auth-control">
              <option value="">Select blood group</option>
              {bloodGroups.map((group) => <option key={group}>{group}</option>)}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="donationDate" className="auth-label">Donation date</label>
            <input id="donationDate" name="donationDate" type="date" required
              defaultValue={existing?.donationDate} className="input auth-control" />
          </div>
          <div className="min-w-0">
            <label htmlFor="donationTime" className="auth-label">Donation time (Dhaka)</label>
            <input id="donationTime" name="donationTime" type="time" required
              defaultValue={existing?.donationTime} className="input auth-control" />
          </div>
        </div>
        <div>
          <label htmlFor="requestMessage" className="auth-label">Request message</label>
          <textarea id="requestMessage" name="requestMessage" rows={5} required minLength={5} maxLength={2000}
            defaultValue={existing?.requestMessage} className="textarea auth-control" />
        </div>
      </fieldset>
      {error && <p role="alert" className="auth-error mt-4">{error}</p>}
      <div className="mt-5"><Button loading={saving} type="submit">{existing ? "Update Donation Request" : "Request"}</Button></div>
    </form>
  );
}
