import type { Metadata } from "next";
import ApprovalPanel from "@/components/ApprovalPanel";
import ClientsData from "@/components/ClientsData";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Kullanıcılar" };

const ClientsPage = async () => {
  const admin = await requireAdmin();
  const [users, settings] = await Promise.all([
    db.user.findMany({
      where: { NOT: { id: admin.id } },
      // never send the password column to the browser
      select: { id: true, name: true, email: true, isAdmin: true, pending: true },
      orderBy: { createdAt: "asc" },
    }),
    db.settings.findUnique({ where: { id: "app" } }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Kullanıcılar</h1>
      <ApprovalPanel
        pendingUsers={users.filter((u) => u.pending)}
        autoApprove={settings?.autoApprove ?? false}
      />
      <ClientsData data={users.filter((u) => !u.pending)} />
    </div>
  );
};

export default ClientsPage;
