import { createHmac, timingSafeEqual } from "node:crypto";

type Account = { id: string; email: string; password: string };
type Purpose = "password-reset" | "verify-email";

const TTL_MS: Record<Purpose, number> = {
  "password-reset": 30 * 60 * 1000,
  "verify-email": 7 * 24 * 60 * 60 * 1000,
};

// Changing the email kills every link. Signing over the password hash also makes a
// reset link single-use; a verification link survives a password change.
const sign = (purpose: Purpose, { id, email, password }: Account, expires: number) =>
  createHmac("sha256", process.env.AUTH_SECRET!)
    .update(JSON.stringify([purpose, id, email, purpose === "password-reset" ? password : "", expires]))
    .digest("base64url");

export const createMailToken = (purpose: Purpose, account: Account, now = Date.now()) => {
  const expires = now + TTL_MS[purpose];
  return `${account.id}.${expires}.${sign(purpose, account, expires)}`;
};

export const mailTokenUserId = (token: string) => {
  const id = token.split(".")[0];
  return /^[0-9a-f]{24}$/.test(id) ? id : null;
};

export const isMailTokenValid = (purpose: Purpose, token: string, account: Account, now = Date.now()) => {
  const [id, expiresRaw, signature = ""] = token.split(".");
  const expires = Number(expiresRaw);
  if (id !== account.id || !(expires > now)) return false;
  const expected = Buffer.from(sign(purpose, account, expires));
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};
