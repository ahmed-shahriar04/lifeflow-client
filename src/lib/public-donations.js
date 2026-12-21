import "server-only";

export async function getPendingDonations({ page = 1, limit = 9, bloodGroup, districtId, date, evaluation } = {}) {
  const query = new URLSearchParams({ page, limit });
  if (bloodGroup) query.set("bloodGroup", bloodGroup);
  if (districtId) query.set("districtId", districtId);
  if (date) query.set("date", date);
  if (evaluation) query.set("view", "evaluation");
  const response = await fetch(
    process.env.NEXT_PUBLIC_API_URL + "/api/donation-requests?" + query,
    { cache: "no-store", signal: AbortSignal.timeout(10_000) },
  );
  if (!response.ok) throw new Error("Blood donation requests are temporarily unavailable.");
  return response.json();
}
