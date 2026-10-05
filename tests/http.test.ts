import { test } from "node:test";
import assert from "node:assert/strict";
const base = process.env.TEST_BASE_URL;
test(
  "anonymous visitors cannot mutate admin data or list private enquiries",
  { skip: !base },
  async () => {
    const r = await fetch(base + "/api/admin/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(r.status, 401);
    for (const url of ["/api/enquiries", "/api/submissions"]) {
      const v = await fetch(base + url);
      assert.equal(v.status, 405);
    }
    const admin = await fetch(base + "/admin", { redirect: "manual" });
    assert.equal(admin.status, 307);
    assert.equal(admin.headers.get("location"), "/admin/login?reason=session");
  },
);

test(
  "public form endpoints reject cross-site and malformed origins",
  { skip: !base },
  async () => {
    for (const origin of ["https://unrelated.example", "null"]) {
      const r = await fetch(base + "/api/enquiries", {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json" },
        body: "{}",
      });
      assert.equal(r.status, 403);
    }
  },
);
