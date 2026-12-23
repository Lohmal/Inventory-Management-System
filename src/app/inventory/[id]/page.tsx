import { db } from "@/lib/db";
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

  const isOwner = inventory.ownerId === user.id;
  const isMember = inventory.members.some((m) => m.userId === user.id);
  if (!isOwner && !isMember) notFound();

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
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              {isOwner && (
                <>
                  <AddMemberDialog
                    inventoryId={inventory.id}
                    members={inventory.members}
                  />
                  <CreateInventoryDialog
                    mode="edit"
                    inventoryId={inventory.id}
                    defaultValues={{
                      name: inventory.name,
                      description: inventory.description,
                    }}
                  />
                </>
              )}
            </div>
          </div>
        </div>

        <ItemsTable items={items} inventoryId={inventory.id} />
      </main>
    </>
  );
}
