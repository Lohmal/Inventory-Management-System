"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isMailTokenValid, mailTokenUserId } from "@/lib/mail-token";
import { mailConfigured } from "@/lib/mailer";
import { getAccount } from "@/lib/session";
import { sendVerification } from "@/lib/verification";

export const verifyEmail = async (token: string) => {
  const id = mailTokenUserId(String(token));
  const user = id && (await db.user.findUnique({ where: { id } }));
  if (user && isMailTokenValid("verify-email", token, user)) {
    await db.user.updateMany({
      where: { id: user.id, email: user.email },
      data: { verifyBy: null },
    });
  }
  revalidatePath("/", "layout");
};

export const resendVerification = async () => {
  const user = await getAccount();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!user.verifyBy) return { error: "E-postanız zaten doğrulandı" };
  if (!mailConfigured()) {
    return { error: "E-posta gönderimi ayarlı değil. Yöneticinize başvurun." };
  }
  return sendVerification(user);
};
