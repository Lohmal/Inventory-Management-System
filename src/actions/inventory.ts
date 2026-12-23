"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { revalidatePath } from "next/cache";

const NO_ACCESS = { error: "Bu işlem için yetkiniz yok" };

const isOwner = async (inventoryId: string, userId: string) =>
  !!(await db.inventory.findFirst({ where: { id: inventoryId, ownerId: userId } }));

const canEditItems = async (inventoryId: string, userId: string) =>
  !!(await db.inventory.findFirst({
    where: {
      id: inventoryId,
      OR: [{ ownerId: userId }, { members: { some: { userId } } }],
    },
  }));

// ── Inventory (container) ──────────────────────────────────────────────────

export const createInventory = async (formData: FormData) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name || !description) return { error: "Ad ve açıklama zorunludur" };

  try {
    const inventory = await db.inventory.create({
      data: { name, description, ownerId: user.id },
    });
    revalidatePath("/");
    return inventory;
  } catch {
    return { error: "Envanter oluşturulamadı" };
  }
};

export const updateInventory = async (formData: FormData, inventoryId: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!(await isOwner(inventoryId, user.id))) return NO_ACCESS;

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name || !description) return { error: "Ad ve açıklama zorunludur" };

  try {
    const inventory = await db.inventory.update({
      where: { id: inventoryId },
      data: { name, description },
    });
    revalidatePath("/");
    revalidatePath(`/inventory/${inventoryId}`);
    return inventory;
  } catch {
    return { error: "Envanter güncellenemedi" };
  }
};

export const deleteInventory = async (inventoryId: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!(await isOwner(inventoryId, user.id))) return NO_ACCESS;

  try {
    await db.inventoryMember.deleteMany({ where: { inventoryId } });
    await db.inventoryItem.deleteMany({ where: { inventoryId } });
    await db.inventory.delete({ where: { id: inventoryId } });
  } catch {
    return { error: "Envanter silinemedi" };
  }

  revalidatePath("/");
};

// ── Members ────────────────────────────────────────────────────────────────

export const addMember = async (inventoryId: string, email: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!(await isOwner(inventoryId, user.id))) return NO_ACCESS;

  const target = await db.user.findUnique({ where: { email } });
  if (!target) return { error: "Bu e-posta ile kayıtlı kullanıcı yok" };

  if (target.pending) return { error: "Bu kullanıcının hesabı henüz onaylanmadı" };

  if (target.id === user.id) return { error: "Bu envanterin sahibi zaten sizsiniz" };

  const existing = await db.inventoryMember.findFirst({
    where: { inventoryId, userId: target.id },
  });
  if (existing) return { error: "Bu kullanıcı zaten üye" };

  try {
    await db.inventoryMember.create({
      data: { inventoryId, userId: target.id },
    });
  } catch {
    return { error: "Üye eklenemedi" };
  }

  revalidatePath(`/inventory/${inventoryId}`);
  return { success: true };
};

export const removeMember = async (inventoryId: string, memberId: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!(await isOwner(inventoryId, user.id))) return NO_ACCESS;
  try {
    await db.inventoryMember.delete({ where: { id: memberId, inventoryId } });
  } catch {
    return { error: "Üye çıkarılamadı" };
  }
  revalidatePath(`/inventory/${inventoryId}`);
};

// ── Inventory Items ────────────────────────────────────────────────────────

export const createItem = async (formData: FormData, inventoryId: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!(await canEditItems(inventoryId, user.id))) return NO_ACCESS;

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = ((formData.get("category") as string) || "").trim();
  const quantity = parseInt(formData.get("quantity") as string) || 1;
  const priceRaw = formData.get("price") as string;
  const price = priceRaw ? parseFloat(priceRaw) : null;

  if (!name || !description) return { error: "Ad ve açıklama zorunludur" };

  try {
    const item = await db.inventoryItem.create({
      data: {
        name,
        description,
        category: category || null,
        quantity,
        price,
        inventoryId,
        createdById: user.id,
      },
    });
    revalidatePath(`/inventory/${inventoryId}`);
    return item;
  } catch {
    return { error: "Ürün eklenemedi" };
  }
};

export const updateItem = async (formData: FormData, itemId: string, inventoryId: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!(await canEditItems(inventoryId, user.id))) return NO_ACCESS;

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = ((formData.get("category") as string) || "").trim();
  const quantity = parseInt(formData.get("quantity") as string) || 1;
  const priceRaw = formData.get("price") as string;
  const price = priceRaw ? parseFloat(priceRaw) : null;

  if (!name || !description) return { error: "Ad ve açıklama zorunludur" };

  try {
    const item = await db.inventoryItem.update({
      where: { id: itemId, inventoryId },
      data: {
        name,
        description,
        category: category || null,
        quantity,
        price,
        updatedById: user.id,
      },
    });
    revalidatePath(`/inventory/${inventoryId}`);
    return item;
  } catch {
    return { error: "Ürün güncellenemedi" };
  }
};

export const deleteItem = async (itemId: string, inventoryId: string) => {
  const user = await getCurrentUser();
  if (!user) return { error: "Oturumunuz kapalı, tekrar giriş yapın" };
  if (!(await canEditItems(inventoryId, user.id))) return NO_ACCESS;
  try {
    await db.inventoryItem.delete({ where: { id: itemId, inventoryId } });
  } catch {
    return { error: "Ürün silinemedi" };
  }
  revalidatePath(`/inventory/${inventoryId}`);
};
