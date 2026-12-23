"use client";

import { FormEvent, ReactNode, useState, useTransition } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { requestPasswordReset, resetPassword } from "@/actions/password";
import { Button } from "@/components/ui/button";
import FormInput from "./FormInput";
import NewPasswordFields from "./NewPasswordFields";

type Result = { error?: string; success?: boolean };

const ResetShell = ({
  title,
  subtitle,
  submit,
  action,
  done,
  children,
}: {
  title: string;
  subtitle: string;
  submit: string;
  action: (formData: FormData) => Promise<Result>;
  done: { title: string; text: string };
  children: ReactNode;
}) => {
  const [result, setResult] = useState<Result>({});
  const [pending, startTransition] = useTransition();

  // onSubmit instead of action, so an error does not clear the fields.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => setResult(await action(formData)));
  };

  if (result.success) {
    return (
      <div role="status">
        <h1 className="text-3xl font-bold tracking-tight">{done.title}</h1>
        <p className="mt-2 text-muted-foreground">{done.text}</p>
        <Button asChild className="mt-8">
          <Link href="/login">Giriş ekranına dön</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted-foreground">{subtitle}</p>
      <form method="post" onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        {children}
        {result.error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {result.error}
          </p>
        )}
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {submit}
        </Button>
      </form>
      <p className="mt-8 text-sm">
        <Link
          href="/login"
          className="font-medium text-primary underline underline-offset-4 hover:no-underline"
        >
          Giriş ekranına dön
        </Link>
      </p>
    </>
  );
};

export const ForgotPasswordForm = () => (
  <ResetShell
    title="Şifrenizi mi unuttunuz?"
    subtitle="Hesabınızın e-postasını yazın, yeni şifre belirlemeniz için bağlantı gönderelim."
    submit="Bağlantı gönder"
    action={requestPasswordReset}
    done={{
      title: "E-postanızı kontrol edin",
      text: "Bu adresle bir hesap varsa bağlantı birkaç dakika içinde gelir ve 30 dakika geçerlidir. Gelmediyse istenmeyen klasörüne bakın.",
    }}
  >
    <FormInput
      label="E-posta"
      name="email"
      type="email"
      placeholder="ornek@sirket.com"
      autoComplete="email"
      required
    />
  </ResetShell>
);

export const ResetPasswordForm = ({ token }: { token: string }) => (
  <ResetShell
    title="Yeni şifre belirleyin"
    subtitle="Bundan sonra bu şifreyle giriş yapacaksınız."
    submit="Şifreyi kaydet"
    action={(formData) => resetPassword(token, formData)}
    done={{ title: "Şifreniz değişti", text: "Yeni şifrenizle giriş yapabilirsiniz." }}
  >
    <NewPasswordFields />
  </ResetShell>
);
