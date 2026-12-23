"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { createInventory, updateInventory } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import { Pencil, Plus } from "lucide-react";
import FormInput from "./FormInput";
import SubmitButton from "./SubmitButton";

type Props = {
  mode?: "create" | "edit";
  inventoryId?: string;
  defaultValues?: { name: string; description: string };
};

const CreateInventoryDialog = ({ mode = "create", inventoryId, defaultValues }: Props) => {
  const [open, setOpen] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    const res = mode === "edit" && inventoryId
      ? await updateInventory(formData, inventoryId)
      : await createInventory(formData);

    if (res && "error" in res) {
      toast({ variant: "destructive", title: res.error });
    } else {
      toast({ title: mode === "edit" ? "Envanter güncellendi" : "Envanter oluşturuldu" });
      setOpen(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {mode === "create" ? (
          <Button>
            <Plus /> Yeni envanter
          </Button>
        ) : (
          <Button variant="outline" size="sm">
            <Pencil /> Düzenle
          </Button>
        )}
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{mode === "edit" ? "Envanteri düzenle" : "Yeni envanter"}</SheetTitle>
          <SheetDescription>Ürünleri tuttuğunuz yer ya da grup: depo, ofis, atölye.</SheetDescription>
        </SheetHeader>
        <form action={handleSubmit} className="mt-6 flex flex-col gap-5">
          <FormInput
            label="Ad"
            name="name"
            placeholder="Merkez depo"
            defaultValue={defaultValues?.name}
            required
          />
          <FormInput
            label="Açıklama"
            name="description"
            placeholder="Zemin kattaki raflar"
            defaultValue={defaultValues?.description}
            required
          />
          <SubmitButton>
            {mode === "edit" ? "Değişiklikleri kaydet" : "Envanter oluştur"}
          </SubmitButton>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default CreateInventoryDialog;
