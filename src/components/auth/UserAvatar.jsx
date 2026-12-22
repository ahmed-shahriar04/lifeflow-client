"use client";

import Image from "next/image";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { isAvatarUrl } from "@/lib/auth-input";

export default function UserAvatar({ image, size = 36, name }) {
  const [failedImage, setFailedImage] = useState(null);
  const style = { width: size, height: size };
  const initials = name?.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
  return <span aria-hidden="true" style={style} className="inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-base-300 align-middle font-bold">
    {failedImage !== image && isAvatarUrl(image, true)
      ? <Image src={image} alt="" width={size} height={size} unoptimized
        style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={() => setFailedImage(image)} />
      : initials || <FontAwesomeIcon icon={faUser} />}
  </span>;
}
