import { db } from "@/lib/db";
import { inventoryAccess } from "@/lib/inventory-access";
import { getCurrentUser } from "@/lib/session";
import { notFound, redirect } from "next/navigation";
import AppBar from "@/components/AppBar";
import ItemsTable from "@/components/ItemsTable";
import AddMemberDialog from "@/components/AddMemberDialog";
import CreateInventoryDialog from "@/components/CreateInventoryDialog";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default async function InventoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // Prisma throws on anything that is not an ObjectId
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();

  const inventory = await db.inventory.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: { include: { user: { select: { name: true, email: true } } } },
      items: {
        include: {
          createdBy: { select: { name: true } },
          updatedBy: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!inventory) notFound();

  const member = inventory.members.find((m) => m.userId === user.id);
  const access = inventoryAccess(inventory.ownerId === user.id, member);
  if (!access.canView) notFound();

  const items = inventory.items.map((item) => ({
    ...item,
    inventoryId: id,
  }));

  return (
    <>
      <AppBar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 w-fit"
          >
            <ChevronLeft className="h-4 w-4" /> Envanterler
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{inventory.name}</h1>
              <p className="text-muted-foreground mt-1">{inventory.description}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Sahibi: {inventory.owner.name}
                {member && ` · Rolünüz: ${member.role === "EDITOR" ? "Düzenleyen" : "Gözlemleyen"}`}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              {access.canManageMembers && (
                <AddMemberDialog
                  inventoryId={inventory.id}
                  members={inventory.members}
                  isOwner={access.isOwner}
                />
              )}
              {access.canEditInventory && (
                <CreateInventoryDialog
                  mode="edit"
                  inventoryId={inventory.id}
                  defaultValues={{
                    name: inventory.name,
                    description: inventory.description,
                  }}
                />
              )}
            </div>
          </div>
        </div>

        <ItemsTable items={items} inventoryId={inventory.id} canEdit={access.canEditItems} />
      </main>
    </>
  );
}
