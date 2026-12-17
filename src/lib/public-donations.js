import "server-only";

export async function getPendingDonations({ page = 1, limit = 9 } = {}) {
  const response = await fetch(
    process.env.NEXT_PUBLIC_API_URL + "/api/donation-requests?" + new URLSearchParams({ page, limit }),
    { cache: "no-store", signal: AbortSignal.timeout(4500) },
  );
  if (!response.ok) throw new Error("Blood donation requests are temporarily unavailable.");
  return response.json();
}
