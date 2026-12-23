import { deleteUserData } from "@/lib/account";
import { db } from "@/lib/db";
import { createMailToken } from "@/lib/mail-token";
import { sendEmailVerification } from "@/lib/mailer";

const DAY_MS = 24 * 60 * 60 * 1000;
const RESEND_WAIT_MS = 2 * 60 * 1000;

export const newVerifyBy = () => new Date(Date.now() + 7 * DAY_MS);

export const daysLeft = (verifyBy: Date) =>
  Math.max(1, Math.ceil((verifyBy.getTime() - Date.now()) / DAY_MS));

// Claims a send atomically, so nobody can flood an inbox.
export const claimMail = async (userId: string, field: "resetRequestedAt" | "verifySentAt") => {
  const { count } = await db.user.updateMany({
    where: {
      id: userId,
      OR: [
        { [field]: { isSet: false } },
        { [field]: null },
        { [field]: { lt: new Date(Date.now() - RESEND_WAIT_MS) } },
      ],
    },
    data: { [field]: new Date() },
  });
  return count > 0;
};

export const sendVerification = async (user: { id: string; email: string; password: string }) => {
  if (!(await claimMail(user.id, "verifySentAt"))) {
    return { error: "Az önce gönderildi. İki dakika sonra tekrar deneyin." };
  }
  try {
    await sendEmailVerification(user.email, createMailToken("verify-email", user));
    return { success: true };
  } catch (err) {
    console.error("Verification email failed:", err);
    return { error: "E-posta gönderilemedi. Biraz sonra tekrar deneyin." };
  }
};

export const deleteExpiredAccounts = async () => {
  const expired = { verifyBy: { lt: new Date() }, isAdmin: false };
  try {
    const users = await db.user.findMany({ where: expired, select: { id: true } });
    for (const { id } of users) {
      // Checked again on delete: the account may have been verified in the meantime.
      await deleteUserData(id, expired).catch((err) =>
        console.error("Unverified account not deleted:", id, err)
      );
    }
  } catch (err) {
    console.error("Unverified account cleanup failed:", err);
  }
};
