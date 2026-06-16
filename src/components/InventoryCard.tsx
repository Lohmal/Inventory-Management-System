"use client";

import Link from "next/link";
import { Package, Users, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteInventory } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import CreateInventoryDialog from "./CreateInventoryDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Props = {
  inventory: {
    id: string;
    name: string;
    description: string;
    _count: { items: number; members: number };
    owner: { name: string };
    isOwner: boolean;
  };
};

const InventoryCard = ({ inventory }: Props) => {
  const handleDelete = async () => {
    const res = await deleteInventory(inventory.id);
    if (res && "error" in res) toast({ title: res.error });
  };

  return (
    <div className="rounded-lg border bg-card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/inventory/${inventory.id}`} className="flex-1">
          <h3 className="font-semibold text-lg leading-tight hover:underline line-clamp-1">
            {inventory.name}
          </h3>
        </Link>
        {inventory.isOwner && (
          <div className="flex gap-1 shrink-0">
            <CreateInventoryDialog
              mode="edit"
              inventoryId={inventory.id}
              defaultValues={{ name: inventory.name, description: inventory.description }}
            />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete &quot;{inventory.name}&quot;?</AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      <p className="text-sm text-muted-foreground line-clamp-2">{inventory.description}</p>

      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-auto pt-2 border-t">
        <span className="flex items-center gap-1">
          <Package className="h-3.5 w-3.5" />
          {inventory._count.items} items
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          {inventory._count.members + 1} members
        </span>
        <span className="ml-auto text-xs">by {inventory.owner.name}</span>
      </div>
    </div>
  );
};

export default InventoryCard;
