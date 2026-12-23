import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { updateUser } from "@/actions/user";
import { toast } from "../hooks/use-toast";
import type { User } from "./ClientsData";
import FormInput from "./FormInput";
import SubmitButton from "./SubmitButton";

const ClientActions = ({ user }: { user: User }) => {
  const [open, setOpen] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    const res = await updateUser(formData, user.id);
    if ("error" in res) {
      toast({ variant: "destructive", title: res.error });
    } else {
      toast({ title: "Kullanıcı güncellendi" });
      setOpen(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">Düzenle</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Kullanıcıyı düzenle</SheetTitle>
          <SheetDescription>Yöneticiler tüm kullanıcıları görüp düzenleyebilir.</SheetDescription>
        </SheetHeader>
        <form action={handleSubmit} className="mt-6 flex flex-col gap-5">
          <FormInput label="Ad soyad" name="name" defaultValue={user.name} required />
          <FormInput label="E-posta" name="email" type="email" defaultValue={user.email} required />
          <FormInput
            label="Yeni şifre"
            name="password"
            type="password"
            placeholder="Değişmeyecekse boş bırakın"
            autoComplete="new-password"
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="role">Yetki</Label>
            <Select name="role" defaultValue={user.isAdmin ? "admin" : "user"}>
              <SelectTrigger id="role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Kullanıcı</SelectItem>
                <SelectItem value="admin">Yönetici</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <SubmitButton>Değişiklikleri kaydet</SubmitButton>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default ClientActions;
