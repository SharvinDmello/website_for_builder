import test from "node:test";
import assert from "node:assert/strict";
import { isAdminRequest } from "./verifyAdmin.mjs";

process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = "test-project";
const token = `h.${Buffer.from(JSON.stringify({ sub: "user/1" })).toString("base64url")}.s`;
const request = (auth) => new Request("http://localhost", { headers: auth ? { authorization: auth } : {} });

test("rejects missing or malformed tokens without calling Firestore", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch");
  for (const auth of [null, "Bearer junk", "Bearer a.b.c", "Basic abc"]) {
    assert.equal(await isAdminRequest(request(auth)), false);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("only accepts a profile Firestore returns with the admin role", async (t) => {
  let reply;
  const fetchMock = t.mock.method(globalThis, "fetch", async () => reply);
  const profile = (role) => Response.json({ fields: { role: { stringValue: role } } });

  reply = profile("admin");
  assert.equal(await isAdminRequest(request(`Bearer ${token}`)), true);
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.ok(url.endsWith("/users/user%2F1"));
  assert.equal(options.headers.Authorization, `Bearer ${token}`);

  reply = profile("user");
  assert.equal(await isAdminRequest(request(`Bearer ${token}`)), false);
  reply = new Response("{}", { status: 401 }); // forged signature
  assert.equal(await isAdminRequest(request(`Bearer ${token}`)), false);
});
