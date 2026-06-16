"use server";

import { db } from "@/lib/db";
import { auth, signIn, signOut } from "../../auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export const loginSignup = async (formData: FormData, isLogin: boolean) => {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const user = await db.user.findUnique({
    where: { email },
    select: { isAdmin: true },
  });

  const res = await signIn("credentials", {
    name,
    email,
    password,
    isLogin,
    redirect: true,
    callbackUrl: "/",
  })
    .then(() => {
      redirect("/");
    })
    .catch((err) => {
      if (err?.toString() == "Error: NEXT_REDIRECT") {
        redirect("/");
      } else return { error: err?.type };
    });

  if (!isLogin && res?.error) {
    return { error: "credentials already exists" };
  } else {
    return { error: "wrong credentials" };
  }
};

export const updateProfile = async (formData: FormData) => {
  const session = await auth();
  if (!session?.user?.email) return { error: "Not authenticated" };

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;

  if (!name || !email) return { error: "Name and email are required" };

  try {
    await db.user.update({
      where: { email: session.user.email },
      data: { name, email },
    });
  } catch {
    return { error: "Failed to update profile" };
  }

  revalidatePath("/settings");
  return { success: true };
};

export const deleteAccount = async () => {
  const session = await auth();
  if (!session?.user?.email) return { error: "Not authenticated" };

  try {
    const user = await db.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) return { error: "User not found" };

    await db.inventoryMember.deleteMany({ where: { userId: user.id } });
    await db.inventoryItem.updateMany({
      where: { createdById: user.id },
      data: { updatedById: null },
    });
    const owned = await db.inventory.findMany({ where: { ownerId: user.id } });
    for (const inv of owned) {
      await db.inventoryMember.deleteMany({ where: { inventoryId: inv.id } });
      await db.inventoryItem.deleteMany({ where: { inventoryId: inv.id } });
    }
    await db.inventory.deleteMany({ where: { ownerId: user.id } });
    await db.user.delete({ where: { id: user.id } });
  } catch {
    return { error: "Failed to delete account" };
  }

  await signOut({ redirectTo: "/" });
};

// admin: update user role
export const updateUserRole = async (
  formData: FormData,
  isAdmin: boolean,
  data: any
) => {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) return { error: "All fields are required" };

  const checkEmail = await db.user.findUnique({ where: { email } });
  if (!checkEmail) return { error: "User not found" };

  try {
    await db.user.update({
      where: { id: data?.id },
      data: { name, email, password, isAdmin },
    });
  } catch {
    return { error: "User not updated" };
  }

  revalidatePath("/dashboard/clients");
  return { success: true };
};
