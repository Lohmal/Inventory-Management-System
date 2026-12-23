import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

// Deletes the account and its inventories. Everything rolls back if it no longer matches `guard`.
export const deleteUserData = (userId: string, guard: Prisma.UserWhereInput = {}) =>
  db.$transaction(async (tx) => {
    const owned = { inventory: { ownerId: userId } };
    await tx.inventoryMember.deleteMany({ where: { OR: [{ userId }, owned] } });
    await tx.inventoryItem.deleteMany({ where: owned });
    await tx.inventory.deleteMany({ where: { ownerId: userId } });

    // Items added to other people's inventories stay, credited to that owner.
    const shared = await tx.inventory.findMany({
      where: { items: { some: { createdById: userId } } },
      select: { id: true, ownerId: true },
    });
    for (const inv of shared) {
      await tx.inventoryItem.updateMany({
        where: { inventoryId: inv.id, createdById: userId },
        data: { createdById: inv.ownerId },
      });
    }
    await tx.inventoryItem.updateMany({
      where: { updatedById: userId },
      data: { updatedById: null },
    });
    await tx.user.delete({ where: { id: userId, AND: guard } });
  });
