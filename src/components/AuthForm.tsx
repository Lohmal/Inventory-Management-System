"use client";

import { FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { loginSignup } from "@/actions/user";
import { Button } from "@/components/ui/button";
import FormInput from "./FormInput";

const copy = {
  login: {
    title: "Giriş yapın",
    subtitle: "Envanterlerinize kaldığınız yerden devam edin.",
    submit: "Giriş yap",
    pending: "Giriş yapılıyor",
    question: "Hesabınız yok mu?",
    link: "Hesap oluşturun",
    href: "/signup",
  },
  signup: {
    title: "Hesap oluşturun",
    subtitle: "Üç bilgi yeterli. Ardından ilk envanterinizi açabilirsiniz.",
    submit: "Hesap oluştur",
    pending: "Hesap oluşturuluyor",
    question: "Zaten hesabınız var mı?",
    link: "Giriş yapın",
    href: "/login",
  },
};

const AuthForm = ({ mode }: { mode: "login" | "signup" }) => {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const t = copy[mode];
  const isLogin = mode === "login";

  // onSubmit instead of action: React clears action forms, losing the typed email on error.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(undefined);
    startTransition(async () => {
      const res = await loginSignup(formData, isLogin);
      setError(res?.error);
    });
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
      <p className="mt-2 text-muted-foreground">{t.subtitle}</p>

      <form method="post" onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
        {!isLogin && <FormInput label="Ad soyad" name="name" autoComplete="name" required />}
        <FormInput
          label="E-posta"
          name="email"
          type="email"
          placeholder="ornek@sirket.com"
          autoComplete="email"
          required
        />
        <FormInput
          label={isLogin ? "Şifre" : "Şifre (en az 8 karakter)"}
          name="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          minLength={isLogin ? undefined : 8}
          required
        />
        {isLogin && (
          <Link
            href="/forgot-password"
            className="-mt-2 self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Şifremi unuttum
          </Link>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {pending ? t.pending : t.submit}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        {t.question}{" "}
        <Link
          href={t.href}
          className="font-medium text-primary underline underline-offset-4 hover:no-underline"
        >
          {t.link}
        </Link>
      </p>
    </>
  );
};

export default AuthForm;
