import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const PREFIX = "scrypt$";
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, COST, (err, key) => (err ? reject(err) : resolve(key)))
  );

// Checks the "password" and "confirm" fields of a form that sets a new password.
export const passwordError = (formData: FormData) => {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return "Şifre en az 8 karakter olmalı";
  if (password !== formData.get("confirm")) return "Şifreler birbiriyle aynı değil";
};

export const isHashed = (stored: string) => stored.startsWith(PREFIX);

export const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `${PREFIX}${salt.toString("base64")}$${key.toString("base64")}`;
};

export const verifyPassword = async (password: string, stored: string) => {
  // Accounts created before hashing; auth.ts rehashes them on login.
  if (!isHashed(stored)) return password === stored;
  const [salt, key] = stored.slice(PREFIX.length).split("$");
  return timingSafeEqual(
    await derive(password, Buffer.from(salt, "base64")),
    Buffer.from(key, "base64")
  );
};
