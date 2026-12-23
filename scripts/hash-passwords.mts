// Hashes every password still stored as plain text. Safe to run more than once.
import { PrismaClient } from "@prisma/client";
import { hashPassword, isHashed } from "../src/lib/password.ts";

const db = new PrismaClient();
const users = await db.user.findMany({ select: { id: true, password: true } });
const plain = users.filter((u) => !isHashed(u.password));
for (const u of plain) {
  // Matching the old value too avoids overwriting a password changed meanwhile.
  await db.user.updateMany({
    where: { id: u.id, password: u.password },
    data: { password: await hashPassword(u.password) },
  });
}
console.log(`${plain.length} / ${users.length} şifre dönüştürüldü.`);
await db.$disconnect();
