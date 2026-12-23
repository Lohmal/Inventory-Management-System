"use server";

import { after } from "next/server";
import { db } from "@/lib/db";
import { createMailToken, isMailTokenValid, mailTokenUserId } from "@/lib/mail-token";
import { mailConfigured, sendPasswordReset } from "@/lib/mailer";
import { hashPassword, passwordError, verifyPassword } from "@/lib/password";
import { getCurrentUser } from "@/lib/session";
import { claimMail } from "@/lib/verification";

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

      if (await claimMail(user.id, "resetRequestedAt")) {
        await sendPasswordReset(user.email, user.name, createMailToken("password-reset", user));
      }
    } catch (err) {
      console.error("Password reset email failed:", err);
    }
  });
  return { success: true };
};

export const resetPassword = async (token: string, formData: FormData) => {
  const invalid = { error: "Bağlantı geçersiz ya da süresi dolmuş. Yeni bir bağlantı isteyin." };
  const id = mailTokenUserId(String(token));
  const user = id && (await db.user.findUnique({ where: { id } }));
  if (!user || !isMailTokenValid("password-reset", token, user)) return invalid;

  const error = passwordError(formData);
  if (error) return { error };

  // Matching the old hash keeps the link single-use even if it is submitted twice at once.
  const { count } = await db.user.updateMany({
    where: { id: user.id, email: user.email, password: user.password },
    // The link came by email, so using it proves the address too.
    data: { password: await hashPassword(String(formData.get("password"))), verifyBy: null },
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
