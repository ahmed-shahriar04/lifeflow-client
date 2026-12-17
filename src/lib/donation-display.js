const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export const statusOptions = [
  ["pending", "Pending"], ["inprogress", "In progress"], ["done", "Done"], ["canceled", "Canceled"],
];

export function formatDonationDate(date) {
  return dateFormatter.format(new Date(date + "T00:00:00Z"));
}
