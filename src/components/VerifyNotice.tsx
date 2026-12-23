"use client";

import { useTransition } from "react";
import { resendVerification } from "@/actions/verification";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const VerifyNotice = ({ email, daysLeft }: { email: string; daysLeft: number }) => {
  const [busy, startTransition] = useTransition();

  const handleResend = () =>
    startTransition(async () => {
      const res = await resendVerification();
      if ("error" in res) toast({ variant: "destructive", title: res.error });
      else toast({ title: "Doğrulama e-postası gönderildi" });
    });

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <p className="min-w-0 text-sm">
        <strong>Onaylanmamış hesap.</strong> <span className="break-all">{email}</span> adresine
        gelen bağlantıyı {daysLeft} gün içinde açmazsanız hesabınız silinir.
      </p>
      <Button size="sm" variant="outline" disabled={busy} onClick={handleResend} className="text-foreground">
        Tekrar gönder
      </Button>
    </div>
  );
};

export default VerifyNotice;
