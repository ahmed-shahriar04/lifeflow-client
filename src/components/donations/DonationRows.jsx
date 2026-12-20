import { formatDonationDate } from "@/lib/donation-display";
import StatusBadge from "@/components/ui/StatusBadge";
import DonationActions from "./DonationActions";

export default function DonationRows({ requests, onChange, manage = false }) {
  return (
    <div className="max-w-full overflow-x-auto rounded-box border border-base-300 bg-base-200" tabIndex={0}
      role="region" aria-label="Scrollable donation request table">
      <table className="table min-w-[55rem]">
        <caption className="sr-only">Donation requests</caption>
        <thead><tr>
          {["Recipient", ...(manage ? ["Requester", "Hospital"] : []), "District and upazila", "Date and Dhaka time", "Blood group", "Status", "Donor", "Actions"]
            .map((column) => <th scope="col" key={column}>{column}</th>)}
        </tr></thead>
        <tbody>
          {requests.map((row) => (
            <tr key={row.id}>
              <th scope="row" className="break-words whitespace-normal">{row.recipientName}{row.demo && <span className="block text-xs text-secondary">Sample request</span>}</th>
              {manage && <>
                <td>{row.requester?.name ?? "—"}<span className="block break-all text-xs text-secondary">{row.requester?.email}</span></td>
                <td>{row.hospitalName ?? "—"}</td>
              </> }
              <td>{row.district}, {row.upazila}</td>
              <td>{formatDonationDate(row.donationDate)} · {row.donationTime}</td>
              <td>{row.bloodGroup}</td>
              <td><StatusBadge status={row.status} /></td>
              <td>{row.donor ? <><b>{row.donor.name}</b><br /><span className="break-all">{row.donor.email}</span></> : "—"}</td>
              <td><DonationActions row={row} onChange={onChange} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
