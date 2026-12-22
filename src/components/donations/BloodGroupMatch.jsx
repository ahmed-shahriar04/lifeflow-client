import { matchesRedCellGroup } from "@/lib/red-cell-compatibility";

export default function BloodGroupMatch({ donorGroup, recipientGroup }) {
  if (!donorGroup || !recipientGroup) return null;
  const match = matchesRedCellGroup(donorGroup, recipientGroup);
  return <p className="inline-flex max-w-full rounded-lg px-3 py-2 text-sm font-medium leading-snug"
    style={{ color: match ? "var(--badge-success-text)" : "var(--badge-error-text)",
      backgroundColor: match ? "var(--badge-success-bg)" : "var(--badge-error-bg)" }}>
    {donorGroup} → {recipientGroup}: {match ? "Blood-group match" : "Blood-group mismatch"}
  </p>;
}
