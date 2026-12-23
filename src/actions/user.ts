"use server";

import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { getCurrentUser } from "@/lib/session";
import { signIn, signOut } from "../../auth";

const NO_ACCESS = { error: "Bu işlem için yetkiniz yok" };
const NOT_AUTHENTICATED = { error: "Oturumunuz kapalı, tekrar giriş yapın" };

export const loginSignup = async (formData: FormData, isLogin: boolean) => {
  if (!isLogin && String(formData.get("password") ?? "").length < 8) {
    return { error: "Şifre en az 8 karakter olmalı." };
  }

  try {
    await signIn("credentials", {
      name: (formData.get("name") as string) ?? "",
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      isLogin,
      redirectTo: "/",
    });
  } catch (err) {
    // A successful sign-in also throws (NEXT_REDIRECT), so rethrow the rest.
    if (!(err instanceof AuthError)) throw err;
    if (err.type !== "CredentialsSignin") {
      return { error: "Sunucuya ulaşılamadı. Biraz sonra tekrar deneyin." };
    }
    return {
      error: isLogin
        ? "E-posta veya şifre hatalı."
        : "Hesap açılamadı. Bu e-posta kayıtlıysa giriş yapmayı deneyin.",
    };
  }
};

export const updateProfile = async (formData: FormData) => {
  const user = await getCurrentUser();
  if (!user) return NOT_AUTHENTICATED;

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;

  if (!name || !email) return { error: "Ad ve e-posta zorunludur" };

  try {
    await db.user.update({ where: { id: user.id }, data: { name, email } });
  } catch {
    return { error: "Profil güncellenemedi. Bu e-posta kullanılıyor olabilir." };
  }

  revalidatePath("/", "layout");
  return { success: true };
};

export const deleteAccount = async () => {
  const user = await getCurrentUser();
  if (!user) return NOT_AUTHENTICATED;

  try {
    await db.$transaction(async (tx) => {
      const owned = { inventory: { ownerId: user.id } };
      await tx.inventoryMember.deleteMany({ where: { OR: [{ userId: user.id }, owned] } });
      await tx.inventoryItem.deleteMany({ where: owned });
      await tx.inventory.deleteMany({ where: { ownerId: user.id } });

      // Items added to other people's inventories stay, credited to that owner.
      const shared = await tx.inventory.findMany({
        where: { items: { some: { createdById: user.id } } },
        select: { id: true, ownerId: true },
      });
      for (const inv of shared) {
        await tx.inventoryItem.updateMany({
          where: { inventoryId: inv.id, createdById: user.id },
          data: { createdById: inv.ownerId },
        });
      }
      await tx.inventoryItem.updateMany({
        where: { updatedById: user.id },
        data: { updatedById: null },
      });
      await tx.user.delete({ where: { id: user.id } });
    });
  } catch {
    return { error: "Hesap silinemedi" };
  }

  await signOut({ redirectTo: "/" });
};

// admin: update another user; an empty password keeps the current one
export const updateUser = async (formData: FormData, userId: string) => {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return NO_ACCESS;

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const isAdmin = formData.get("role") === "admin";

  if (!name || !email) return { error: "Ad ve e-posta zorunludur" };

  try {
    await db.user.update({
      where: { id: userId },
      data: { name, email, isAdmin, ...(password && { password: await hashPassword(password) }) },
    });
  } catch {
    return { error: "Kullanıcı güncellenemedi. Bu e-posta kullanılıyor olabilir." };
  }

  revalidatePath("/dashboard/clients");
  return { success: true };
};

export const approveUser = async (userId: string) => {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return NO_ACCESS;

  try {
    await db.user.update({ where: { id: userId }, data: { pending: false } });
  } catch {
    return { error: "Kayıt onaylanamadı" };
  }
  revalidatePath("/", "layout");
};

export const rejectUser = async (userId: string) => {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return NO_ACCESS;

  try {
    // Only pending accounts: another admin may have approved it in the meantime.
    await db.user.delete({ where: { id: userId, pending: true } });
  } catch {
    return { error: "Kayıt reddedilemedi. Bu arada onaylanmış olabilir." };
  }
  revalidatePath("/", "layout");
};

export const setAutoApprove = async (autoApprove: boolean) => {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return NO_ACCESS;

  try {
    await db.settings.upsert({
      where: { id: "app" },
      create: { id: "app", autoApprove },
      update: { autoApprove },
    });
  } catch {
    return { error: "Ayar kaydedilemedi" };
  }
  revalidatePath("/dashboard/clients");
};
