import type { Metadata } from "next";
import Link from "next/link";
import { verifyEmail } from "@/actions/verification";
import SubmitButton from "@/components/SubmitButton";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { isMailTokenValid, mailTokenUserId } from "@/lib/mail-token";

export const metadata: Metadata = { title: "E-posta doğrulama", referrer: "no-referrer" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const token = String((await searchParams).token ?? "");
  const id = mailTokenUserId(token);
  const user = id && (await db.user.findUnique({ where: { id } }));

  if (!user || !isMailTokenValid("verify-email", token, user)) {
    return (
      <>
        <h1 className="text-3xl font-bold tracking-tight">Bu bağlantı geçerli değil</h1>
        <p className="mt-2 text-muted-foreground">
          Süresi dolmuş olabilir. Giriş yapıp sayfanın üstündeki uyarıdan yeni bağlantı isteyin.
        </p>
        <Button asChild className="mt-8 self-start">
          <Link href="/login">Giriş yap</Link>
        </Button>
      </>
    );
  }

  if (!user.verifyBy) {
    return (
      <>
        <h1 className="text-3xl font-bold tracking-tight">E-postanız doğrulandı</h1>
        <p className="mt-2 text-muted-foreground">
          {user.pending
            ? "Bir yönetici kaydınızı onayladığında envanterleri kullanmaya başlayabilirsiniz."
            : "Hesabınız kullanıma hazır."}
        </p>
        <Button asChild className="mt-8 self-start">
          <Link href="/">Devam et</Link>
        </Button>
      </>
    );
  }

  // A button, because mail scanners open links on their own.
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Hesabınızı doğrulayın</h1>
      <p className="mt-2 text-muted-foreground">
        <span className="break-all font-medium text-foreground">{user.email}</span> adresinin size
        ait olduğunu onaylayın.
      </p>
      <form action={verifyEmail.bind(null, token)} className="mt-8">
        <SubmitButton>Hesabımı doğrula</SubmitButton>
      </form>
    </>
  );
}
