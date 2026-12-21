import { formatDonationDate } from "@/lib/donation-display";
import StatusBadge from "@/components/ui/StatusBadge";
import DonationActions from "./DonationActions";

export default function DonationRows({ requests, onChange, manage = false }) {
  return (
    <ul className="dashboard-requests result-list" aria-label="Donation requests">
      {requests.map((row, index) => (
        <li key={row.id} className="dashboard-card dashboard-request" style={{ "--result-delay": (index % 3) * 45 + "ms" }}>
          <header>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="dashboard-request-group" aria-label={"Blood group " + row.bloodGroup}>{row.bloodGroup}</span>
              <StatusBadge status={row.status} />
            </div>
            <h3 className="wrap-anywhere">{row.recipientName}</h3>
            {row.demo && <p data-fixture-label className="text-xs text-secondary">Sample request</p>}
          </header>
          <dl className="dashboard-request-meta">
            <div><dt>Location</dt><dd>{row.district}, {row.upazila}</dd></div>
            <div><dt>Date and Dhaka time</dt><dd>{formatDonationDate(row.donationDate)} · {row.donationTime}</dd></div>
            {manage && <>
              <div><dt>Requester</dt><dd>{row.requester?.name ?? "—"}
                {row.requester?.email && <span className="block text-xs text-secondary">{row.requester.email}</span>}</dd></div>
              <div><dt>Hospital</dt><dd>{row.hospitalName ?? "—"}</dd></div>
            </>}
            {row.donor && <div><dt>Donor</dt><dd>{row.donor.name}
              <span className="block text-xs text-secondary">{row.donor.email}</span></dd></div>}
          </dl>
          <div className="dashboard-request-actions"><DonationActions row={row} onChange={onChange} /></div>
        </li>
      ))}
    </ul>
  );
}
