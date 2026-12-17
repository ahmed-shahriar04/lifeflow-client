import assert from "node:assert/strict";
import test from "node:test";
import config from "../next.config.mjs";
import { browserAuthResponse } from "../src/lib/auth-response.js";

test("frontend headers deny framing and MIME sniffing and suppress referrers", async () => {
  const [{ source, headers }] = await config.headers();
  const values = new Headers(headers.map(({ key, value }) => [key, value]));
  assert.equal(source, "/:path*");
  assert.equal(values.get("x-frame-options"), "DENY");
  assert.equal(values.get("x-content-type-options"), "nosniff");
  assert.equal(values.get("referrer-policy"), "no-referrer");
  assert.match(values.get("content-security-policy"), /frame-ancestors 'none'/);
});

test("auth JSON omits raw session credentials and preserves cookie delivery", async () => {
  const request = new Request("http://localhost:3000/api/auth/sign-in/email");
  const original = Response.json({
    token: "fixture-session",
    session: { id: "fixture-id", token: "fixture-session", ipAddress: "127.0.0.1", userAgent: "fixture" },
    user: { role: "donor" },
  }, { headers: [["Set-Cookie", "a=fixture; HttpOnly"], ["Set-Cookie", "b=fixture"]] });
  const result = await browserAuthResponse(request, original);
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.deepEqual(result.headers.getSetCookie(), original.headers.getSetCookie());
  assert.deepEqual(await result.json(), { session: { id: "fixture-id" }, user: { role: "donor" } });
});

test("dedicated JWT response, OAuth redirects and logout retain their semantics", async () => {
  const base = "http://localhost:3000/api/auth";
  const jwt = await browserAuthResponse(new Request(base + "/token"), Response.json({ token: "jwt-fixture" }));
  assert.deepEqual(await jwt.json(), { token: "jwt-fixture" });
  assert.equal(jwt.headers.get("cache-control"), "no-store");

  const redirect = await browserAuthResponse(new Request(base + "/callback/google"),
    Response.redirect("http://localhost:3000/dashboard"));
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get("location"), "http://localhost:3000/dashboard");

  const logout = await browserAuthResponse(new Request(base + "/sign-out"),
    new Response(null, { status: 204, headers: { "Set-Cookie": "a=; Max-Age=0" } }));
  assert.equal(logout.status, 204);
  assert.equal(logout.headers.get("set-cookie"), "a=; Max-Age=0");
});
