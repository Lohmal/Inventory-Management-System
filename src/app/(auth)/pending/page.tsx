import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import VerifyNotice from "@/components/VerifyNotice";
import { getAccount } from "@/lib/session";
import { daysLeft } from "@/lib/verification";
import { signOut } from "../../../../auth";

export const metadata: Metadata = { title: "Onay bekleniyor" };

export default async function PendingPage() {
  const user = await getAccount();
  if (!user) redirect("/login");
  if (!user.pending) redirect("/");

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Hesabınız onay bekliyor</h1>
      <p className="mt-2 text-muted-foreground">
        <span className="break-all font-medium text-foreground">{user.email}</span> adresiyle
        kaydınızı aldık. Bir yönetici onayladığında envanterleri kullanmaya başlayabilirsiniz.
      </p>
      {user.verifyBy && (
        <div className="mt-6 rounded-lg bg-signal p-4 text-brand">
          <VerifyNotice email={user.email} daysLeft={daysLeft(user.verifyBy)} />
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          {/* A full page load, so the approval is read again */}
          <a href="/pending">Durumu yenile</a>
        </Button>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <Button type="submit" variant="outline">
            Çıkış yap
          </Button>
        </form>
      </div>
    </>
  );
}
