import { matchesRedCellGroup } from "@/lib/red-cell-compatibility";

export default function BloodGroupMatch({ donorGroup, recipientGroup }) {
  if (!donorGroup || !recipientGroup) return null;
  const match = matchesRedCellGroup(donorGroup, recipientGroup);
  return <p className={"badge badge-soft h-auto whitespace-normal " + (match ? "badge-success" : "badge-error")}>
    {donorGroup} → {recipientGroup}: {match ? "Blood-group match" : "Blood-group mismatch"}
  </p>;
}
