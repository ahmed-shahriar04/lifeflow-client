import assert from "node:assert/strict";
import { test } from "node:test";
import { hasProfile, isAvatarUrl, profileSchema, registrationSchema, safeReturnTo } from "../src/lib/auth-input.js";

const profile = { bloodGroup: "O+", district: "1", upazila: "1", image: "https://i.ibb.co/example.webp" };
const registration = {
  ...profile, name: "Example Donor", email: "DONOR@example.test",
  password: "Example#123", confirmPassword: "Example#123",
};

test("public donor visibility requires an explicit boolean choice", () => {
  assert.equal(registrationSchema.parse(registration).donorSearchVisible, undefined);
  assert.equal(registrationSchema.parse({ ...registration, donorSearchVisible: true }).donorSearchVisible, true);
  assert.equal(profileSchema.parse({ ...profile, donorSearchVisible: false }).donorSearchVisible, false);
  assert.equal(registrationSchema.safeParse({ ...registration, donorSearchVisible: "true" }).success, false);
});

test("registration requires matching passwords and rejects role and status overrides", () => {
  assert.equal(registrationSchema.parse(registration).email, "donor@example.test");
  for (const input of [
    { ...registration, confirmPassword: "different" },
    { ...registration, role: "admin" },
    { ...registration, status: "blocked" },
    { ...registration, bloodGroup: "Z+" },
    { ...registration, district: { $ne: "" } },
    { ...registration, image: "https://example.com/avatar.png" },
  ]) assert.equal(registrationSchema.safeParse(input).success, false);
});

test("profile input limits writes and recognizes supported avatar sources", () => {
  assert.equal(hasProfile(profile), true);
  assert.equal(hasProfile({ ...profile, bloodGroup: null }), false);
  assert.equal(isAvatarUrl("https://lh3.googleusercontent.com/avatar", true), true);
  assert.equal(isAvatarUrl("https://i.ibb.co.example.com/avatar", true), false);
  for (const key of ["id", "email", "role", "status", "emailVerified"]) {
    assert.equal(profileSchema.safeParse({ ...profile, [key]: "untrusted" }).success, false);
  }
});

test("return destinations stay within protected local routes", () => {
  assert.equal(safeReturnTo("/dashboard/profile?tab=summary"), "/dashboard/profile?tab=summary");
  assert.equal(safeReturnTo("/funding"), "/funding");
  assert.equal(safeReturnTo("/funding/success?session_id=cs_test_fixture"), "/funding/success?session_id=cs_test_fixture");
  assert.equal(safeReturnTo("/funding/cancel"), "/funding/cancel");
  assert.equal(safeReturnTo("/blood-donation-requests/request-1"), "/blood-donation-requests/request-1");
  for (const destination of [null, "https://example.com", "//example.com", "/\\example.com",
    "/dashboard/../../login", "/dashboard-example", "/login?next=/dashboard"]) {
    assert.equal(safeReturnTo(destination), "/dashboard");
  }
});
