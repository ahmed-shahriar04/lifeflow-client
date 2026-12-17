"use client";

import { useEffect, useState } from "react";
import { donationApi } from "@/lib/donation-api";

export default function useDonationData(path, read = donationApi) {
  const [generation, setGeneration] = useState(0);
  const [result, setResult] = useState(null);
  const key = path + "|" + generation;

  useEffect(() => {
    const controller = new AbortController();
    read(path, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ key, data });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ key, error: error.message, status: error.cause });
    });
    return () => controller.abort();
  }, [key, path, read]);

  return {
    ...(result?.key === key ? result : { loading: true }),
    refresh: () => setGeneration((current) => current + 1),
  };
}
