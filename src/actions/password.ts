"use server";

import { after } from "next/server";
import { db } from "@/lib/db";
import { mailConfigured, sendPasswordReset } from "@/lib/mailer";
import { hashPassword, passwordError, verifyPassword } from "@/lib/password";
import { createResetToken, isResetTokenValid, resetTokenUserId } from "@/lib/reset-token";
import { getCurrentUser } from "@/lib/session";

const RESEND_WAIT_MS = 2 * 60 * 1000;

export const requestPasswordReset = async (formData: FormData) => {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "E-posta zorunludur" };
  if (!mailConfigured()) {
    return { error: "E-posta gönderimi ayarlı değil. Yöneticinize başvurun." };
  }

  // Runs after the response, so neither the answer nor its timing reveals who has an account.
  after(async () => {
    try {
      const user = await db.user.findUnique({ where: { email } });
      if (!user) return;

      // Claims the send atomically, so nobody can flood an inbox.
      const { count } = await db.user.updateMany({
        where: {
          id: user.id,
          OR: [
            { resetRequestedAt: { isSet: false } },
            { resetRequestedAt: null },
            { resetRequestedAt: { lt: new Date(Date.now() - RESEND_WAIT_MS) } },
          ],
        },
        data: { resetRequestedAt: new Date() },
      });
      if (count) await sendPasswordReset(user.email, user.name, createResetToken(user));
    } catch (err) {
      console.error("Password reset email failed:", err);
    }
  });
  return { success: true };
};

export const resetPassword = async (token: string, formData: FormData) => {
  const invalid = { error: "Bağlantı geçersiz ya da süresi dolmuş. Yeni bir bağlantı isteyin." };
  const id = resetTokenUserId(String(token));
  const user = id && (await db.user.findUnique({ where: { id } }));
  if (!user || !isResetTokenValid(token, user)) return invalid;

  const error = passwordError(formData);
  if (error) return { error };

  // Matching the old hash keeps the link single-use even if it is submitted twice at once.
  const { count } = await db.user.updateMany({
    where: { id: user.id, password: user.password },
    data: { password: await hashPassword(String(formData.get("password"))) },
  });
  return count ? { success: true } : invalid;
};

export const changePassword = async (formData: FormData) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };

  if (!(await verifyPassword(String(formData.get("current") ?? ""), user.password))) {
    return { error: "Mevcut şifreniz hatalı" };
  }
  const error = passwordError(formData);
  if (error) return { error };

  await db.user.update({
    where: { id: user.id },
    data: { password: await hashPassword(String(formData.get("password"))) },
  });
  return { success: true };
};
