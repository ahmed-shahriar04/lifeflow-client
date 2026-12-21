import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faClock, faMinus, faRotate, faXmark } from "@fortawesome/free-solid-svg-icons";

const icons = { success: faCheck, warning: faClock, info: faRotate, neutral: faMinus, error: faXmark };

const statuses = {
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "error" },
  pending: { label: "Pending", tone: "warning" },
  inprogress: { label: "In Progress", tone: "info" },
  done: { label: "Done", tone: "success" },
  canceled: { label: "Canceled", tone: "neutral" },
  active: { label: "Active", tone: "success" },
  blocked: { label: "Blocked", tone: "error" },
};

export default function StatusBadge({ status, label: customLabel }) {
  const { label, tone } = statuses[status] ?? { label: "Unknown", tone: "neutral" };
  return <span className={"status-badge status-" + tone}>
    <FontAwesomeIcon icon={icons[tone]} aria-hidden="true" />{customLabel ?? label}
  </span>;
}
