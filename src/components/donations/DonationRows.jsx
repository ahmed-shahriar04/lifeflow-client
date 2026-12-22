import { formatDonationDate } from "@/lib/donation-display";
import StatusBadge from "@/components/ui/StatusBadge";
import DonationActions from "./DonationActions";

export default function DonationRows({ requests, onChange, manage = false, preview = false }) {
  return (
    <div className="dashboard-card dashboard-request-table overflow-x-auto rounded-box bg-base-200" tabIndex={0}
      role="region" aria-label="Donation requests table">
      <table className="table min-w-[53rem]">
        <caption className="sr-only">Donation requests</caption>
        <thead>
          <tr>
            <th scope="col">Recipient</th>
            <th scope="col">District and upazila</th>
            <th scope="col">Date and Dhaka time</th>
            <th scope="col">Blood group</th>
            <th scope="col">Status</th>
            {manage && <><th scope="col">Requester</th><th scope="col">Hospital</th></>}
            <th scope="col">Assigned donor</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody className="result-list">
          {requests.map((row, index) => (
            <tr key={row.id} style={{ "--result-delay": (index % 3) * 45 + "ms" }}>
              <th scope="row" className="wrap-anywhere">
                {row.recipientName}
                {row.demo && <span data-fixture-label className="block text-xs font-normal text-secondary">Evaluation request</span>}
              </th>
              <td>{[row.district, row.upazila].filter(Boolean).join(", ") || "—"}</td>
              <td>{formatDonationDate(row.donationDate)} · {row.donationTime}</td>
              <td><span className="dashboard-request-group">{row.bloodGroup}</span></td>
              <td><StatusBadge status={row.status} /></td>
              {manage && <>
                <td>{row.requester?.name ?? "—"}
                  {row.requester?.email && <span className="block break-all text-xs text-secondary">{row.requester.email}</span>}
                </td>
                <td>{row.hospitalName ?? "—"}</td>
              </>}
              <td>{row.donor?.name ?? "—"}
                {row.donor?.email && <span className="block break-all text-xs text-secondary">{row.donor.email}</span>}
              </td>
              <td><DonationActions preview={preview} row={row} onChange={onChange} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
