import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, isHashed, verifyPassword } from "../src/lib/password.ts";

test("hashes are salted and verify only the right password", async () => {
  const [a, b] = await Promise.all([hashPassword("şifre1"), hashPassword("şifre1")]);
  assert.ok(isHashed(a) && !a.includes("şifre1"));
  assert.notEqual(a, b);
  assert.equal(await verifyPassword("şifre1", a), true);
  assert.equal(await verifyPassword("şifre2", a), false);
  assert.equal(await verifyPassword(a, a), false);
});

test("legacy plain text passwords still verify", async () => {
  assert.equal(await verifyPassword("eski", "eski"), true);
  assert.equal(await verifyPassword("yanlış", "eski"), false);
});
