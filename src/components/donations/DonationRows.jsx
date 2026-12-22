import { formatDonationDate } from "@/lib/donation-display";
import StatusBadge from "@/components/ui/StatusBadge";
import DonationActions from "./DonationActions";

function CellLabel({ children }) {
  return <span aria-hidden="true" className="dashboard-cell-label hidden text-xs font-semibold">{children}</span>;
}

export default function DonationRows({ requests, onChange, manage = false, preview = false }) {
  return (
    <div className="dashboard-card dashboard-request-table overflow-x-auto rounded-box bg-base-200" tabIndex={0}
      role="region" aria-label="Donation requests table">
      <table role="table" className="table min-w-[53rem]">
        <caption className="sr-only">Donation requests</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Recipient</th>
            <th role="columnheader" scope="col">District and upazila</th>
            <th role="columnheader" scope="col">Date and Dhaka time</th>
            <th role="columnheader" scope="col">Blood group</th>
            <th role="columnheader" scope="col">Status</th>
            {manage && <><th role="columnheader" scope="col">Requester</th><th role="columnheader" scope="col">Hospital</th></>}
            <th role="columnheader" scope="col">Assigned donor</th>
            <th role="columnheader" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="result-list">
          {requests.map((row, index) => (
            <tr role="row" key={row.id} style={{ "--result-delay": (index % 3) * 45 + "ms" }}>
              <th role="rowheader" scope="row" className="wrap-anywhere">
                {row.recipientName}
                {row.demo && <span data-fixture-label className="block text-xs font-normal text-secondary">Evaluation request</span>}
              </th>
              <td role="cell"><CellLabel>Location</CellLabel>{[row.district, row.upazila].filter(Boolean).join(", ") || "—"}</td>
              <td role="cell"><CellLabel>Date and Dhaka time</CellLabel>{formatDonationDate(row.donationDate)} · {row.donationTime}</td>
              <td role="cell"><CellLabel>Blood group</CellLabel><span className="dashboard-request-group">{row.bloodGroup}</span></td>
              <td role="cell"><CellLabel>Status</CellLabel><StatusBadge status={row.status} /></td>
              {manage && <>
                <td role="cell"><CellLabel>Requester</CellLabel>{row.requester?.name ?? "—"}
                  {row.requester?.email && <span className="block break-all text-xs text-secondary">{row.requester.email}</span>}
                </td>
                <td role="cell"><CellLabel>Hospital</CellLabel>{row.hospitalName ?? "—"}</td>
              </>}
              <td role="cell"><CellLabel>Assigned donor</CellLabel>{row.donor?.name ?? "—"}
                {row.donor?.email && <span className="block break-all text-xs text-secondary">{row.donor.email}</span>}
              </td>
              <td role="cell"><DonationActions preview={preview} row={row} onChange={onChange} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
