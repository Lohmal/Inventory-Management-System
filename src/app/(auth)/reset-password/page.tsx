import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/ResetForms";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { isMailTokenValid, mailTokenUserId } from "@/lib/mail-token";

export const metadata: Metadata = { title: "Yeni şifre", referrer: "no-referrer" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const token = String((await searchParams).token ?? "");
  const id = mailTokenUserId(token);
  const user = id && (await db.user.findUnique({ where: { id } }));

  if (user && isMailTokenValid("password-reset", token, user)) return <ResetPasswordForm token={token} />;

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Bu bağlantı artık geçerli değil</h1>
      <p className="mt-2 text-muted-foreground">
        Bağlantılar 30 dakika geçerlidir ve bir kez kullanılabilir.
      </p>
      <div className="mt-8">
        <Button asChild>
          <Link href="/forgot-password">Yeni bağlantı iste</Link>
        </Button>
      </div>
    </>
  );
}
