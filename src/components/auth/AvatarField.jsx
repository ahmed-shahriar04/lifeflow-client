"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera } from "@fortawesome/free-solid-svg-icons";
import UserAvatar from "./UserAvatar";

export const avatarTypes = ["image/jpeg", "image/png", "image/webp"];
export const avatarSizeLimit = 2 * 1024 * 1024;

export default function AvatarField({ avatar, name, email }) {
  const input = useRef(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function remove() {
    input.current.value = "";
    setPreview("");
    setError("");
  }

  function choose(event) {
    const file = event.target.files?.[0];
    setError("");
    setPreview("");
    if (!file) return;
    if (!file.size || file.size > avatarSizeLimit || !avatarTypes.includes(file.type)) {
      event.target.value = "";
      setError("Choose a JPEG, PNG, or WebP image up to 2 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="auth-avatar-field" data-auth-field>
      <label className="auth-avatar-control" htmlFor="avatar">
        <input ref={input} id="avatar" name="avatar" type="file" className="sr-only"
          accept={avatarTypes.join(",")} required={!avatar} onChange={choose}
          aria-invalid={Boolean(error)} aria-describedby={error ? "avatar-help avatar-error" : "avatar-help"} />
        {preview ? (
          <Image src={preview} width={62} height={62} alt="" unoptimized className="auth-avatar-preview"
            onError={() => { remove(); setError("That image could not be read. Choose another file."); }} />
        ) : avatar ? <UserAvatar image={avatar} name={name} size={62} /> : null}
        <span className="auth-avatar-camera"><FontAwesomeIcon icon={faCamera} aria-hidden="true" /></span>
        <span className="sr-only">{preview || avatar ? "Replace profile photo" : "Upload profile photo"}</span>
      </label>
      <div className="min-w-0">
        {name && <p className="font-semibold wrap-anywhere">{name}</p>}
        {email && <p className="text-sm text-secondary wrap-anywhere">{email}</p>}
        <p aria-hidden="true" className="text-sm font-semibold">{preview || avatar ? "Replace profile photo" : "Upload profile photo"}</p>
        <p id="avatar-help" className="text-xs text-secondary">JPEG, PNG, or WebP. Up to 2 MB.{avatar && " Optional."}</p>
        {preview && <button type="button" className="text-sm underline" onClick={remove}>Remove selection</button>}
        {error && <p id="avatar-error" role="alert" className="auth-error mt-1">{error}</p>}
      </div>
    </div>
  );
}
