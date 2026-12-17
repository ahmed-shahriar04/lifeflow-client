"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

export default function PasswordField({ name = "password", label = "Password", register = false, error, onChange }) {
  const [visible, setVisible] = useState(false);
  return (
    <div data-auth-field>
      <label className="auth-label" htmlFor={name}>{label}</label>
      <div className="relative">
        <input className="input auth-control pr-14" id={name} name={name}
          type={visible ? "text" : "password"} required
          autoComplete={register ? "new-password" : "current-password"}
          aria-invalid={error ? true : undefined} aria-describedby={error ? name + "-error" : undefined}
          onChange={onChange}
          minLength={register ? 8 : undefined} maxLength={128} />
        <button type="button" aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
          aria-controls={name} onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-field text-secondary">
          <FontAwesomeIcon key={String(visible)} icon={visible ? faEyeSlash : faEye} className="auth-password-eye" aria-hidden="true" />
        </button>
      </div>
      {error && <p id={name + "-error"} role="alert" className="auth-error mt-1">{error}</p>}
    </div>
  );
}
