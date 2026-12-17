import { authenticatedRequest } from "./auth-client";

export const donationApi = (path = "", options) => authenticatedRequest("/donation-requests" + path, options);
