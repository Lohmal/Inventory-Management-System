import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { db } from "@/lib/db";

// The signed-in account even if it is still waiting for approval.
export const getAccount = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  return db.user.findUnique({ where: { id: session.user.id } });
});

// Every page and action goes through here, so a pending account can reach nothing.
export const getCurrentUser = async () => {
  const user = await getAccount();
  if (user?.pending) redirect("/pending");
  return user;
};

// Call in every admin page too: a layout alone does not protect its pages.
export const requireAdmin = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.isAdmin) redirect("/");
  return user;
};
