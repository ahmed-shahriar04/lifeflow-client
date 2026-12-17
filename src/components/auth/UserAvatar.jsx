"use client";

import Image from "next/image";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { isAvatarUrl } from "@/lib/auth-input";

export default function UserAvatar({ image, size = 36 }) {
  const [failedImage, setFailedImage] = useState(null);
  const style = { width: size, height: size };
  if (failedImage !== image && isAvatarUrl(image, true)) {
    return <Image src={image} alt="" width={size} height={size} unoptimized
      onError={() => setFailedImage(image)} className="shrink-0 rounded-full object-cover" />;
  }

  return <span aria-hidden="true" style={style} className="grid shrink-0 place-items-center rounded-full bg-base-300">
    <FontAwesomeIcon icon={faUser} />
  </span>;
}
