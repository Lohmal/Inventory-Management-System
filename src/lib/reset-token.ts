import { createHmac, timingSafeEqual } from "node:crypto";

type Account = { id: string; email: string; password: string };

const TTL_MS = 30 * 60 * 1000;

// Signing over the current password hash makes the link single-use: setting a new
// password (or changing the email) invalidates every link sent before.
const sign = ({ id, email, password }: Account, expires: number) =>
  createHmac("sha256", process.env.AUTH_SECRET!)
    .update(JSON.stringify(["password-reset", id, email, password, expires]))
    .digest("base64url");

export const createResetToken = (account: Account, now = Date.now()) => {
  const expires = now + TTL_MS;
  return `${account.id}.${expires}.${sign(account, expires)}`;
};

export const resetTokenUserId = (token: string) => {
  const id = token.split(".")[0];
  return /^[0-9a-f]{24}$/.test(id) ? id : null;
};

export const isResetTokenValid = (token: string, account: Account, now = Date.now()) => {
  const [id, expiresRaw, signature = ""] = token.split(".");
  const expires = Number(expiresRaw);
  if (id !== account.id || !(expires > now)) return false;
  const expected = Buffer.from(sign(account, expires));
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};
