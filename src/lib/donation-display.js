const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export const statusOptions = [
  ["pending", "Pending"], ["inprogress", "In progress"], ["done", "Done"], ["canceled", "Canceled"],
];

export function formatDonationDate(date) {
  if (typeof date !== "string") return "Date unavailable";
  const day = /^\d{4}-\d{2}-\d{2}(?=$|T)/.exec(date)?.[0];
  if (!day) return "Date unavailable";
  const parsed = new Date(day + "T00:00:00Z");
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) return "Date unavailable";
  return dateFormatter.format(parsed);
}
