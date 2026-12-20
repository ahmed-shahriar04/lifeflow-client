import { authenticatedRequest } from "@/lib/auth-client";

export const applicationPath = "/dashboard/volunteer-application";
export const managementPath = "/dashboard/volunteer-applications";
export const applicationChange = "lifeflow:volunteer-applications-updated";

export function volunteerRequest(path, options) {
  return authenticatedRequest("/volunteer-applications" + path, options);
}

export const availabilityOptions = { weekdays: "Weekdays", weekends: "Weekends", flexible: "Flexible" };
export const statusLabels = { pending: "Pending Review", approved: "Approved", rejected: "Rejected" };
export const formatDate = (date) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka",
}).format(new Date(date));
