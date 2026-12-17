import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInbox } from "@fortawesome/free-solid-svg-icons";

export default function EmptyState({ title, description }) {
  return (
    <div className="rounded-box border border-dashed border-base-300 px-4 py-5 text-center">
      <FontAwesomeIcon icon={faInbox} className="mb-2 text-primary" />
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-secondary">{description}</p>
    </div>
  );
}
