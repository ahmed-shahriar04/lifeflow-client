"use client";

import { useCallback, useEffect, useState } from "react";
import { donationApi } from "@/lib/donation-api";

export default function useDonationData(path, read = donationApi, { keepPrevious = false, keepPreviousOnChange = false } = {}) {
  const [generation, setGeneration] = useState(0);
  const [result, setResult] = useState(null);
  const key = path + "|" + generation;
  const refresh = useCallback(() => setGeneration((current) => current + 1), []);

  useEffect(() => {
    if (path === null) return;
    const controller = new AbortController();
    read(path, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ key, path, data });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ key, error: error.message, status: error.cause });
    });
    return () => controller.abort();
  }, [key, path, read]);

  if (result?.key === key) return { ...result, refresh };
  const loading = path !== null;
  const retainData = loading && (keepPreviousOnChange || (keepPrevious && result?.path === path));
  return { loading, data: retainData ? result?.data : undefined, refresh };
}
