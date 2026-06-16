"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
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

  const handleAdd = async () => {
    if (!email.trim()) return;
    setLoading(true);
    const res = await addMember(inventoryId, email.trim());
    setLoading(false);
    if (res && "error" in res) {
      toast({ title: res.error });
    } else {
      toast({ title: "Member added" });
      setEmail("");
    }
  };

  const handleRemove = async (memberId: string) => {
    const res = await removeMember(inventoryId, memberId);
    if (res && "error" in res) toast({ title: res.error });
    else toast({ title: "Member removed" });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus className="mr-2 h-4 w-4" /> Members ({members.length})
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Manage Members</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-4 mt-6">
          <div className="flex flex-col gap-1.5">
            <Label>Add by email</Label>
            <div className="flex gap-2">
              <Input
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
              <Button onClick={handleAdd} disabled={loading} size="sm">
                Add
              </Button>
            </div>
          </div>

          {members.length > 0 && (
            <div className="flex flex-col gap-2 mt-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">
                Current members
              </Label>
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-md border px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive h-7 w-7"
                    onClick={() => handleRemove(m.id)}
                  >
                    <X className="h-3.5 w-3.5" />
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
