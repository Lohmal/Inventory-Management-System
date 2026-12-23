import assert from "node:assert/strict";
import test from "node:test";
import { createMailToken, isMailTokenValid, mailTokenUserId } from "../src/lib/mail-token.ts";

process.env.AUTH_SECRET = "test";
const user = { id: "a".repeat(24), email: "a@example.test", password: "hash1" };
const now = 1_000_000;
const token = createMailToken("password-reset", user, now);

test("a fresh link works for its own account only", () => {
  assert.equal(mailTokenUserId(token), user.id);
  assert.equal(isMailTokenValid("password-reset", token, user, now), true);
  assert.equal(isMailTokenValid("password-reset", token, { ...user, id: "b".repeat(24) }, now), false);
});

test("a link dies after 30 minutes, a password change or an email change", () => {
  assert.equal(isMailTokenValid("password-reset", token, user, now + 30 * 60 * 1000), false);
  assert.equal(isMailTokenValid("password-reset", token, { ...user, password: "hash2" }, now), false);
  assert.equal(isMailTokenValid("password-reset", token, { ...user, email: "b@example.test" }, now), false);
});

test("tampered or malformed links are rejected", () => {
  const [id, expires, signature] = token.split(".");
  assert.equal(isMailTokenValid("password-reset", `${id}.${Number(expires) + 1}.${signature}`, user, now), false);
  for (const bad of ["", "x", id, `${id}.${expires}`, `${id}.${expires}.x`]) {
    assert.equal(isMailTokenValid("password-reset", bad, user, now), false);
  }
  assert.equal(mailTokenUserId("../x"), null);
});

test("a verification link lasts 7 days and never works as a reset link", () => {
  const verify = createMailToken("verify-email", user, now);
  const valid = (account = user, at = now) => isMailTokenValid("verify-email", verify, account, at);
  assert.equal(valid({ ...user, password: "hash2" }, now + 6 * 24 * 60 * 60 * 1000), true);
  assert.equal(valid(user, now + 7 * 24 * 60 * 60 * 1000), false);
  assert.equal(valid({ ...user, email: "b@example.test" }), false);
  assert.equal(isMailTokenValid("password-reset", verify, user, now), false);
  assert.equal(isMailTokenValid("verify-email", token, user, now), false);
});
