import assert from "node:assert/strict";
import test from "node:test";
import { createResetToken, isResetTokenValid, resetTokenUserId } from "../src/lib/reset-token.ts";

process.env.AUTH_SECRET = "test";
const user = { id: "a".repeat(24), email: "a@example.test", password: "hash1" };
const now = 1_000_000;
const token = createResetToken(user, now);

test("a fresh link works for its own account only", () => {
  assert.equal(resetTokenUserId(token), user.id);
  assert.equal(isResetTokenValid(token, user, now), true);
  assert.equal(isResetTokenValid(token, { ...user, id: "b".repeat(24) }, now), false);
});

test("a link dies after 30 minutes, a password change or an email change", () => {
  assert.equal(isResetTokenValid(token, user, now + 30 * 60 * 1000), false);
  assert.equal(isResetTokenValid(token, { ...user, password: "hash2" }, now), false);
  assert.equal(isResetTokenValid(token, { ...user, email: "b@example.test" }, now), false);
});

test("tampered or malformed links are rejected", () => {
  const [id, expires, signature] = token.split(".");
  assert.equal(isResetTokenValid(`${id}.${Number(expires) + 1}.${signature}`, user, now), false);
  for (const bad of ["", "x", id, `${id}.${expires}`, `${id}.${expires}.x`]) {
    assert.equal(isResetTokenValid(bad, user, now), false);
  }
  assert.equal(resetTokenUserId("../x"), null);
});
