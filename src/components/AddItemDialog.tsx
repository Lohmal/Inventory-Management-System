"use client";

import { useState } from "react";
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
import { createItem, updateItem } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import { Pencil, Plus } from "lucide-react";
import FormInput from "./FormInput";
import SubmitButton from "./SubmitButton";

type Props = {
  inventoryId: string;
  mode?: "create" | "edit";
  itemId?: string;
  categories?: string[];
  defaultValues?: {
    name: string;
    description: string;
    category?: string | null;
    quantity: number;
    price?: number | null;
  };
};

const AddItemDialog = ({ inventoryId, mode = "create", itemId, categories = [], defaultValues }: Props) => {
  const [open, setOpen] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    const res = mode === "edit" && itemId
      ? await updateItem(formData, itemId, inventoryId)
      : await createItem(formData, inventoryId);

    if (res && "error" in res) {
      toast({ variant: "destructive", title: res.error });
    } else {
      toast({ title: mode === "edit" ? "Ürün güncellendi" : "Ürün eklendi" });
      setOpen(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {mode === "create" ? (
          <Button className="ml-auto">
            <Plus /> Ürün ekle
          </Button>
        ) : (
          <Button variant="outline" size="sm">
            <Pencil className="sm:hidden" />
            <span className="max-sm:sr-only">Düzenle</span>
          </Button>
        )}
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{mode === "edit" ? "Ürünü düzenle" : "Ürün ekle"}</SheetTitle>
          <SheetDescription>Envanterin tüm üyeleri bu bilgileri görür.</SheetDescription>
        </SheetHeader>
        <form action={handleSubmit} className="mt-6 flex flex-col gap-5">
          <FormInput
            label="Ad"
            name="name"
            placeholder="Koli bandı"
            defaultValue={defaultValues?.name}
            required
          />
          <FormInput
            label="Açıklama"
            name="description"
            placeholder="45 mm, şeffaf"
            defaultValue={defaultValues?.description}
            required
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="category">Kategori (isteğe bağlı)</Label>
            <Input
              id="category"
              name="category"
              list="category-options"
              placeholder="Seçin ya da yeni bir kategori yazın"
              defaultValue={defaultValues?.category ?? ""}
            />
            <datalist id="category-options">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="Adet"
              name="quantity"
              type="number"
              min="1"
              defaultValue={defaultValues?.quantity ?? 1}
              required
            />
            <FormInput
              label="Fiyat (TL, isteğe bağlı)"
              name="price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={defaultValues?.price ?? ""}
            />
          </div>
          <SubmitButton>{mode === "edit" ? "Değişiklikleri kaydet" : "Ürünü ekle"}</SubmitButton>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default AddItemDialog;
