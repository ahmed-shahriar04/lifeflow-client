import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faDroplet } from "@fortawesome/free-solid-svg-icons";
import { bloodGroups } from "@/lib/auth-input";

export default function BloodGroupRadio({ className = "", initial = "", showCheck = false }) {
  return (
    <fieldset className={className}>
      <legend className="auth-label">Blood group</legend>
      <div className="donor-blood-grid">
        {bloodGroups.map((group) => (
          <label className="donor-blood-option" key={group}>
            <input type="radio" name="bloodGroup" value={group} defaultChecked={initial === group}
              required className="sr-only" />
            <FontAwesomeIcon icon={faDroplet} aria-hidden="true" />
            <span>{group}</span>
            {showCheck && <FontAwesomeIcon icon={faCheck} className="auth-blood-check" aria-hidden="true" />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
