import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AppBar from "@/components/AppBar";
import ProfileSettings from "@/components/ProfileSettings";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Ayarlar" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <AppBar />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">Ayarlar</h1>
        <ProfileSettings user={{ name: user.name, email: user.email }} />
      </main>
    </>
  );
}
