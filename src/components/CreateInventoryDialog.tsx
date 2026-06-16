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
import { createInventory, updateInventory } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

type Props = {
  mode?: "create" | "edit";
  inventoryId?: string;
  defaultValues?: { name: string; description: string };
};

const CreateInventoryDialog = ({ mode = "create", inventoryId, defaultValues }: Props) => {
  const [open, setOpen] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    const res: any =
      mode === "edit" && inventoryId
        ? await updateInventory(formData, inventoryId)
        : await createInventory(formData);

    if (res?.error) {
      toast({ title: res.error });
    } else {
      toast({ title: mode === "edit" ? "Inventory updated" : "Inventory created" });
      setOpen(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {mode === "create" ? (
          <Button>
            <Plus className="mr-2 h-4 w-4" /> New Inventory
          </Button>
        ) : (
          <Button variant="outline" size="sm">Edit</Button>
        )}
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{mode === "edit" ? "Edit Inventory" : "Create Inventory"}</SheetTitle>
        </SheetHeader>
        <form action={handleSubmit} className="flex flex-col gap-4 mt-6">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="Inventory name"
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
          <Button type="submit" className="mt-2">
            {mode === "edit" ? "Save Changes" : "Create"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default CreateInventoryDialog;
