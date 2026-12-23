import { ReactNode } from "react";
import AppBar from "@/components/AppBar";
import DashboardNav from "@/components/DashboardNav";
import { requireAdmin } from "@/lib/session";

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  await requireAdmin();

  return (
    <>
      <AppBar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <DashboardNav />
        {children}
      </main>
    </>
  );
};

export default DashboardLayout;
