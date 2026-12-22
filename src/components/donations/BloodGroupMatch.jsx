import { matchesRedCellGroup } from "@/lib/red-cell-compatibility";

export default function BloodGroupMatch({ donorGroup, recipientGroup }) {
  if (!donorGroup || !recipientGroup) return null;
  const match = matchesRedCellGroup(donorGroup, recipientGroup);
  return <p className={"badge badge-soft h-auto max-w-full whitespace-normal rounded-full px-3 py-1.5 text-sm font-medium " + (match ? "badge-success" : "badge-error")}>
    {donorGroup} → {recipientGroup}: {match ? "Blood-group match" : "Blood-group mismatch"}
  </p>;
}
