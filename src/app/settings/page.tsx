import { auth } from "../../../auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import AppBar from "@/components/AppBar";
import ProfileSettings from "@/components/ProfileSettings";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const user = await db.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, name: true, email: true },
  });
  if (!user) redirect("/login");

  return (
    <>
      <AppBar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>
        <ProfileSettings user={user} />
      </main>
    </>
  );
}
