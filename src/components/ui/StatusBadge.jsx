const statuses = {
  pending: { label: "Pending", tone: "warning" },
  inprogress: { label: "In Progress", tone: "info" },
  done: { label: "Done", tone: "success" },
  canceled: { label: "Canceled", tone: "neutral" },
  active: { label: "Active", tone: "success" },
  blocked: { label: "Blocked", tone: "error" },
};

export default function StatusBadge({ status }) {
  const { label, tone } = statuses[status] ?? { label: "Unknown", tone: "neutral" };
  return <span className={"badge status-badge status-" + tone}>{label}</span>;
}
