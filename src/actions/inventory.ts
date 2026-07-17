"use server";

import { db } from "@/lib/db";
import { auth } from "../../auth";
import { revalidatePath } from "next/cache";

const getSession = async () => {
  const session = await auth();
  if (!session?.user?.email) return null;
  return db.user.findUnique({ where: { email: session.user.email } });
};

// ── Inventory (container) ──────────────────────────────────────────────────

export const createInventory = async (formData: FormData) => {
  const user = await getSession();
  if (!user) return { error: "Not authenticated" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name || !description) return { error: "Name and description are required" };

  try {
    const inventory = await db.inventory.create({
      data: { name, description, ownerId: user.id },
    });
    revalidatePath("/");
    return inventory;
  } catch {
    return { error: "Failed to create inventory" };
  }
};

export const updateInventory = async (formData: FormData, inventoryId: string) => {
  const user = await getSession();
  if (!user) return { error: "Not authenticated" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name || !description) return { error: "Name and description are required" };

  try {
    const inventory = await db.inventory.update({
      where: { id: inventoryId },
      data: { name, description },
    });
    revalidatePath("/");
    revalidatePath(`/inventory/${inventoryId}`);
    return inventory;
  } catch {
    return { error: "Failed to update inventory" };
  }
};

export const deleteInventory = async (inventoryId: string) => {
  const user = await getSession();
  if (!user) return { error: "Not authenticated" };

  try {
    await db.inventoryMember.deleteMany({ where: { inventoryId } });
    await db.inventoryItem.deleteMany({ where: { inventoryId } });
    await db.inventory.delete({ where: { id: inventoryId } });
  } catch {
    return { error: "Failed to delete inventory" };
  }

  revalidatePath("/");
};

// ── Members ────────────────────────────────────────────────────────────────

export const addMember = async (inventoryId: string, email: string) => {
  const user = await getSession();
  if (!user) return { error: "Not authenticated" };

  const target = await db.user.findUnique({ where: { email } });
  if (!target) return { error: "User not found" };

  if (target.id === user.id) return { error: "You are already the owner" };

  const existing = await db.inventoryMember.findFirst({
    where: { inventoryId, userId: target.id },
  });
  if (existing) return { error: "User is already a member" };

  try {
    await db.inventoryMember.create({
      data: { inventoryId, userId: target.id },
    });
  } catch {
    return { error: "Failed to add member" };
  }

  revalidatePath(`/inventory/${inventoryId}`);
  return { success: true };
};

export const removeMember = async (inventoryId: string, memberId: string) => {
  try {
    await db.inventoryMember.delete({ where: { id: memberId } });
  } catch {
    return { error: "Failed to remove member" };
  }
  revalidatePath(`/inventory/${inventoryId}`);
};

// ── Inventory Items ────────────────────────────────────────────────────────

export const createItem = async (formData: FormData, inventoryId: string) => {
  const user = await getSession();
  if (!user) return { error: "Not authenticated" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = ((formData.get("category") as string) || "").trim();
  const quantity = parseInt(formData.get("quantity") as string) || 1;
  const priceRaw = formData.get("price") as string;
  const price = priceRaw ? parseFloat(priceRaw) : null;

  if (!name || !description) return { error: "Name and description are required" };

  try {
    const item = await db.inventoryItem.create({
      data: {
        name,
        description,
        category: category || null,
        quantity,
        price: price ?? undefined,
        inventoryId,
        createdById: user.id,
      },
    });
    revalidatePath(`/inventory/${inventoryId}`);
    return item;
  } catch {
    return { error: "Failed to create item" };
  }
};

export const updateItem = async (formData: FormData, itemId: string, inventoryId: string) => {
  const user = await getSession();
  if (!user) return { error: "Not authenticated" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = ((formData.get("category") as string) || "").trim();
  const quantity = parseInt(formData.get("quantity") as string) || 1;
  const priceRaw = formData.get("price") as string;
  const price = priceRaw ? parseFloat(priceRaw) : null;

  if (!name || !description) return { error: "Name and description are required" };

  try {
    const item = await db.inventoryItem.update({
      where: { id: itemId },
      data: {
        name,
        description,
        category: category || null,
        quantity,
        price: price ?? undefined,
        updatedById: user.id,
      },
    });
    revalidatePath(`/inventory/${inventoryId}`);
    return item;
  } catch {
    return { error: "Failed to update item" };
  }
};

export const deleteItem = async (itemId: string, inventoryId: string) => {
  try {
    await db.inventoryItem.delete({ where: { id: itemId } });
  } catch {
    return { error: "Failed to delete item" };
  }
  revalidatePath(`/inventory/${inventoryId}`);
};
