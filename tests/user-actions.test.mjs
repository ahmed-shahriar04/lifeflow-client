import assert from "node:assert/strict";
import { test } from "node:test";
import { availableUserActions } from "../src/lib/user-actions.js";

test("admin menu lists only valid actions for the target role, status, and identity", () => {
  const labels = (user) => availableUserActions(user).map(([label]) => label);
  assert.deepEqual(labels({ role: "admin", status: "active", isSelf: true }), []);
  assert.deepEqual(labels({ role: "donor", status: "active" }), ["Block User", "Make Volunteer", "Make Admin"]);
  assert.deepEqual(labels({ role: "volunteer", status: "blocked" }), ["Unblock User", "Make Admin"]);
  assert.deepEqual(labels({ role: "admin", status: "blocked" }), ["Unblock User"]);
});
