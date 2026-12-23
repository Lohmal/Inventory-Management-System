"use client";

import { useOptimistic, useTransition } from "react";
import { approveUser, rejectUser, setAutoApprove } from "@/actions/user";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import ConfirmDelete from "./ConfirmDelete";

type Props = {
  pendingUsers: {
    id: string;
    name: string;
    email: string;
    pending: boolean;
    daysLeft: number | null;
  }[];
  autoApprove: boolean;
};

const ApprovalPanel = ({ pendingUsers, autoApprove }: Props) => {
  const [busy, startTransition] = useTransition();
  const [checked, setChecked] = useOptimistic(autoApprove);

  const run = (action: () => Promise<{ error: string } | undefined>, done: string) =>
    startTransition(async () => {
      const res = await action();
      if (res?.error) toast({ variant: "destructive", title: res.error });
      else toast({ title: done });
    });

  const handleToggle = (on: boolean) =>
    startTransition(async () => {
      setChecked(on);
      const res = await setAutoApprove(on);
      if (res?.error) toast({ variant: "destructive", title: res.error });
    });

  return (
    <section className="rounded-lg border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <h2 className="text-lg font-semibold">
          Onay bekleyenler{pendingUsers.length > 0 && ` (${pendingUsers.length})`}
        </h2>
        <div className="flex max-w-sm items-start gap-3">
          <Checkbox
            id="auto-approve"
            checked={checked}
            disabled={busy}
            onCheckedChange={(value) => handleToggle(value === true)}
            aria-describedby="auto-approve-hint"
          />
          <div>
            <Label htmlFor="auto-approve">Yeni kayıtları otomatik onayla</Label>
            <p id="auto-approve-hint" className="mt-1 text-sm text-muted-foreground">
              Açıkken kaydolan herkes beklemeden girer. Şu an bekleyenleri etkilemez.
            </p>
          </div>
        </div>
      </div>

      {pendingUsers.length === 0 ? (
        <p className="border-t p-5 text-sm text-muted-foreground">Onay bekleyen kayıt yok.</p>
      ) : (
        <ul className="divide-y border-t">
          {pendingUsers.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <p className="font-medium">{user.name}</p>
                <p className="break-all text-sm text-muted-foreground">{user.email}</p>
                <p className="text-sm text-muted-foreground">
                  {[
                    user.pending && "Giriş için onay bekliyor",
                    user.daysLeft && `E-posta doğrulanmadı, ${user.daysLeft} gün sonra silinir`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={busy}
                  aria-label={`${user.name} kaydını onayla`}
                  onClick={() => run(() => approveUser(user.id), `${user.name} onaylandı`)}
                >
                  Onayla
                </Button>
                <ConfirmDelete
                  trigger={
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      aria-label={`${user.name} kaydını reddet`}
                    >
                      Reddet
                    </Button>
                  }
                  title={`${user.name} reddedilsin mi?`}
                  description="Hesap ve varsa açtığı envanterler silinir. Bu kişi isterse yeniden kaydolabilir."
                  confirmLabel="Reddet"
                  onConfirm={() => rejectUser(user.id)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ApprovalPanel;
