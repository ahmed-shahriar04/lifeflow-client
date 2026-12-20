import "server-only";

export function hasFundingPreview() {
  return process.env.NODE_ENV === "development" && process.env.LIFEFLOW_STRIPE_TEST_UI === "true";
}
