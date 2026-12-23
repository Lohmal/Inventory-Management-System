import { redirect } from "next/navigation";
import AppBar from "@/components/AppBar";
import AuthDesign from "@/components/AuthDesign";
import CreateInventoryDialog from "@/components/CreateInventoryDialog";
import InventoryCard from "@/components/InventoryCard";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { auth } from "../../auth";

export default async function Home() {
  const session = await auth();

  if (!session?.user) {
    return (
      <>
        <AppBar />
        <AuthDesign />
      </>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const include = {
    owner: { select: { name: true } },
    _count: { select: { items: true, members: true } },
  };
  const [owned, shared] = await Promise.all([
    db.inventory.findMany({
      where: { ownerId: user.id },
      include,
      orderBy: { updatedAt: "desc" },
    }),
    db.inventory.findMany({
      where: { members: { some: { userId: user.id } } },
      include,
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const sections = [
    { title: "Sahibi olduklarım", inventories: owned, isOwner: true },
    { title: "Benimle paylaşılanlar", inventories: shared, isOwner: false },
  ].filter((s) => s.inventories.length > 0);

  return (
    <>
      <AppBar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight">Envanterler</h1>
          {sections.length > 0 && <CreateInventoryDialog />}
        </div>

        {sections.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed px-6 py-20 text-center">
            <h2 className="text-lg font-semibold">Henüz envanteriniz yok</h2>
            <p className="mb-6 mt-1 max-w-sm text-muted-foreground">
              Bir depo, oda ya da dolapla başlayın. Ürünleri sonra içine eklersiniz.
            </p>
            <CreateInventoryDialog />
          </div>
        ) : (
          <div className="space-y-10">
            {sections.map(({ title, inventories, isOwner }) => (
              <section key={title}>
                <h2 className="mb-4 font-semibold text-muted-foreground">{title}</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {inventories.map((inv) => (
                    <InventoryCard key={inv.id} inventory={{ ...inv, isOwner }} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
