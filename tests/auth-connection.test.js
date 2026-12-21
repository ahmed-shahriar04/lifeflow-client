import { test } from "node:test";
import assert from "node:assert/strict";
import { createAuthConnection } from "../src/lib/auth-connection.js";

test("auth initialization recovers after an Atlas timeout and shares the replacement", async () => {
  let opens = 0;
  const auth = createAuthConnection(async () => {
    if (++opens === 1) throw new Error("Atlas timeout");
    return { generation: opens };
  });
  const first = auth.get();
  assert.equal(auth.get(), first);
  await assert.rejects(first, /Atlas timeout/);
  const [left, right] = await Promise.all([auth.get(), auth.get()]);
  assert.equal(left, right);
  assert.equal(opens, 2);
});

test("a closed topology invalidates only its own Better Auth instance", async () => {
  let opens = 0;
  const auth = createAuthConnection(async () => ({ generation: ++opens }));
  const closed = new Error("Failed to get session", { cause: { name: "MongoTopologyClosedError" } });
  const first = await auth.get();
  auth.discardClosed(closed, first);
  const replacement = await auth.get();
  auth.discardClosed(closed, first);
  assert.equal(await auth.get(), replacement);
  assert.equal(opens, 2);
});
