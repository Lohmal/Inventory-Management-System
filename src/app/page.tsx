import AppBar from "@/components/AppBar";
import AuthDesign from "@/components/AuthDesign";
import { auth } from "../../auth";
import { db } from "@/lib/db";
import CreateInventoryDialog from "@/components/CreateInventoryDialog";
import InventoryCard from "@/components/InventoryCard";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LayoutDashboard } from "lucide-react";

export default async function Home() {
  const session = await auth();

  if (!session?.user?.email) {
    return (
      <>
        <AppBar />
        <AuthDesign />
      </>
    );
  }

  const user = await db.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) return null;

  const [ownedRaw, memberRaw] = await Promise.all([
    db.inventory.findMany({
      where: { ownerId: user.id },
      include: { owner: { select: { name: true } }, _count: { select: { items: true, members: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    db.inventory.findMany({
      where: { members: { some: { userId: user.id } } },
      include: { owner: { select: { name: true } }, _count: { select: { items: true, members: true } } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const owned = ownedRaw.map((inv) => ({ ...inv, isOwner: true }));
  const member = memberRaw.map((inv) => ({ ...inv, isOwner: false }));

  return (
    <>
      <AppBar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">My Inventories</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Welcome back, {user.name}
            </p>
          </div>
          <div className="flex gap-2">
              {user.isAdmin && (
                <Link href="/dashboard">
                  <Button variant="outline">
                    <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
                  </Button>
                </Link>
              )}
              <CreateInventoryDialog />
            </div>
        </div>

        {owned.length === 0 && member.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-lg font-medium">No inventories yet</p>
            <p className="text-sm mt-1">Create your first inventory to get started.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {owned.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Owned by me
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {owned.map((inv) => (
                    <InventoryCard key={inv.id} inventory={inv} />
                  ))}
                </div>
              </section>
            )}

            {member.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Shared with me
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {member.map((inv) => (
                    <InventoryCard key={inv.id} inventory={inv} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </>
  );
}
