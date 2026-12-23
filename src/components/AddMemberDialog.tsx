"use client";

import { FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { addMember, removeMember, transferOwnership, updateMember } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import type { MemberAccess } from "@/lib/inventory-access";
import { UserPlus, X } from "lucide-react";
import ConfirmDelete from "./ConfirmDelete";

type Member = MemberAccess & { id: string; user: { name: string; email: string } };
type Role = MemberAccess["role"];

type Props = {
  inventoryId: string;
  members: Member[];
  isOwner: boolean;
};

const RoleSelect = ({
  value,
  onChange,
  label,
  disabled,
}: {
  value: Role;
  onChange: (role: Role) => void;
  label: string;
  disabled: boolean;
}) => (
  <Select value={value} onValueChange={(role) => onChange(role as Role)} disabled={disabled}>
    <SelectTrigger aria-label={label}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="EDITOR">Düzenleyen</SelectItem>
      <SelectItem value="VIEWER">Gözlemleyen</SelectItem>
    </SelectContent>
  </Select>
);

const AddMemberDialog = ({ inventoryId, members, isOwner }: Props) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("VIEWER");
  const [busy, startTransition] = useTransition();

  const run = (
    action: () => Promise<{ error: string } | { success: boolean } | undefined>,
    done: string,
    onDone?: () => void
  ) =>
    startTransition(async () => {
      const res = await action();
      if (res && "error" in res) {
        toast({ variant: "destructive", title: res.error });
      } else {
        toast({ title: done });
        onDone?.();
      }
    });

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    run(() => addMember(inventoryId, email.trim(), role), "Üye eklendi", () => setEmail(""));
  };

  const handleUpdate = (member: Member, change: Partial<MemberAccess>) =>
    run(
      () =>
        updateMember(inventoryId, member.id, {
          role: member.role,
          canManageMembers: member.canManageMembers,
          canEditInventory: member.canEditInventory,
          ...change,
        }),
      "Yetki güncellendi"
    );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus /> Üyeler ({members.length})
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Üyeler</SheetTitle>
          <SheetDescription>
            Düzenleyen ürün ekler, değiştirir ve siler. Gözlemleyen yalnızca görür. Ekleyeceğiniz
            kişinin IMS hesabı olmalı.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 flex flex-col gap-6">
          <form onSubmit={handleAdd} className="flex flex-col gap-2">
            <Label htmlFor="member-email">E-posta</Label>
            <Input
              id="member-email"
              type="email"
              required
              placeholder="ornek@sirket.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="flex gap-2">
              <RoleSelect value={role} onChange={setRole} label="Yeni üyenin rolü" disabled={busy} />
              <Button type="submit" disabled={busy}>
                Ekle
              </Button>
            </div>
          </form>

          {members.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-medium">Mevcut üyeler</h3>
              {members.map((m) => (
                <div key={m.id} className="flex flex-col gap-3 rounded-md border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{m.user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{m.user.email}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={busy}
                      aria-label={`${m.user.name} üyeliğini kaldır`}
                      className="h-9 w-9 shrink-0 text-destructive hover:text-destructive"
                      onClick={() => run(() => removeMember(inventoryId, m.id), "Üye çıkarıldı")}
                    >
                      <X />
                    </Button>
                  </div>

                  <RoleSelect
                    value={m.role}
                    onChange={(value) => handleUpdate(m, { role: value })}
                    label={`${m.user.name} rolü`}
                    disabled={busy}
                  />

                  {m.role === "EDITOR" &&
                    (
                      [
                        ["canManageMembers", "Üyeleri ve rolleri yönetebilir"],
                        ["canEditInventory", "Envanteri düzenleyebilir"],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="flex items-center gap-3">
                        <Checkbox
                          id={`${key}-${m.id}`}
                          checked={m[key]}
                          disabled={busy}
                          onCheckedChange={(value) => handleUpdate(m, { [key]: value === true })}
                        />
                        <Label htmlFor={`${key}-${m.id}`} className="font-normal">
                          {label}
                        </Label>
                      </div>
                    ))}

                  {isOwner && (
                    <ConfirmDelete
                      trigger={
                        <Button variant="outline" size="sm" disabled={busy}>
                          Sahipliği aktar
                        </Button>
                      }
                      title={`Sahiplik ${m.user.name} adlı kişiye aktarılsın mı?`}
                      description="Siz iki izni de açık bir Düzenleyen olursunuz. Bunu geri alamazsınız, yalnızca yeni sahip geri aktarabilir."
                      confirmLabel="Aktar"
                      onConfirm={() => transferOwnership(inventoryId, m.id)}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default AddMemberDialog;
