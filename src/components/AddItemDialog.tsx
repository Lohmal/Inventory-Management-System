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
import { createItem, updateItem } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

type Props = {
  inventoryId: string;
  mode?: "create" | "edit";
  itemId?: string;
  defaultValues?: {
    name: string;
    description: string;
    quantity: number;
    price?: number | null;
  };
};

const AddItemDialog = ({ inventoryId, mode = "create", itemId, defaultValues }: Props) => {
  const [open, setOpen] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    const res: any =
      mode === "edit" && itemId
        ? await updateItem(formData, itemId, inventoryId)
        : await createItem(formData, inventoryId);

    if (res?.error) {
      toast({ title: res.error });
    } else {
      toast({ title: mode === "edit" ? "Item updated" : "Item added" });
      setOpen(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {mode === "create" ? (
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" /> Add Item
          </Button>
        ) : (
          <Button variant="outline" size="sm">Edit</Button>
        )}
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{mode === "edit" ? "Edit Item" : "Add Item"}</SheetTitle>
        </SheetHeader>
        <form action={handleSubmit} className="flex flex-col gap-4 mt-6">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="Item name"
              defaultValue={defaultValues?.name}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              name="description"
              placeholder="Short description"
              defaultValue={defaultValues?.description}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quantity">Quantity (Adet)</Label>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              min="1"
              placeholder="1"
              defaultValue={defaultValues?.quantity ?? 1}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="price">
              Price (optional)
            </Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0"
              placeholder="Leave empty if free"
              defaultValue={defaultValues?.price ?? ""}
            />
          </div>
          <Button type="submit" className="mt-2">
            {mode === "edit" ? "Save Changes" : "Add Item"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default AddItemDialog;
