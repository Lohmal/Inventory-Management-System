import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Yönetim" };

const Dashboard = async () => {
  await requireAdmin();
  const [userCount, inventoryCount, itemCount] = await Promise.all([
    db.user.count(),
    db.inventory.count(),
    db.inventoryItem.count(),
  ]);

  const stats = [
    { label: "Kullanıcı", value: userCount },
    { label: "Envanter", value: inventoryCount },
    { label: "Ürün kaydı", value: itemCount },
  ];

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Genel bakış</h1>
      <dl className="mt-6 grid divide-y rounded-lg border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse gap-1 p-6">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-4xl font-bold tabular-nums">{value.toLocaleString("tr-TR")}</dd>
          </div>
        ))}
      </dl>
    </>
  );
};

export default Dashboard;
