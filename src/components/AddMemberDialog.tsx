"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { addMember, removeMember } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import { UserPlus, X } from "lucide-react";

type Member = { id: string; user: { name: string; email: string } };

type Props = {
  inventoryId: string;
  members: Member[];
};

const AddMemberDialog = ({ inventoryId, members }: Props) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await addMember(inventoryId, email.trim());
    setLoading(false);
    if (res && "error" in res) {
      toast({ variant: "destructive", title: res.error });
    } else {
      toast({ title: "Üye eklendi" });
      setEmail("");
    }
  };

  const handleRemove = async (memberId: string) => {
    const res = await removeMember(inventoryId, memberId);
    if (res && "error" in res) toast({ variant: "destructive", title: res.error });
    else toast({ title: "Üye çıkarıldı" });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus /> Üyeler ({members.length})
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Üyeler</SheetTitle>
          <SheetDescription>
            Üyeler ürün ekleyip düzenleyebilir. Ekleyeceğiniz kişinin IMS hesabı olmalı.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 mt-6">
          <form onSubmit={handleAdd} className="flex flex-col gap-2">
            <Label htmlFor="member-email">E-posta</Label>
            <div className="flex gap-2">
              <Input
                id="member-email"
                type="email"
                required
                placeholder="ornek@sirket.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" disabled={loading}>
                Ekle
              </Button>
            </div>
          </form>

          {members.length > 0 && (
            <div className="flex flex-col gap-2 mt-2">
              <h3 className="text-sm font-medium">Mevcut üyeler</h3>
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-md border px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{m.user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{m.user.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${m.user.name} üyeliğini kaldır`}
                    className="text-destructive hover:text-destructive h-9 w-9 shrink-0"
                    onClick={() => handleRemove(m.id)}
                  >
                    <X />
                  </Button>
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
