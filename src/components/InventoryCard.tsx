"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteInventory } from "@/actions/inventory";
import ConfirmDelete from "./ConfirmDelete";
import CreateInventoryDialog from "./CreateInventoryDialog";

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

const InventoryCard = ({ inventory }: Props) => (
  <article className="flex flex-col rounded-lg border bg-card transition-colors focus-within:border-primary hover:border-primary">
    <Link
      href={`/inventory/${inventory.id}`}
      className="flex flex-1 flex-col rounded-t-lg p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <h3 className="line-clamp-1 text-lg font-semibold">{inventory.name}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{inventory.description}</p>
      <p className="mt-auto pt-6 text-sm text-muted-foreground">
        <span className="mr-1.5 text-3xl font-bold tabular-nums text-foreground">
          {inventory._count.items}
        </span>
        ürün
      </p>
    </Link>

    <div className="flex min-h-14 items-center justify-between gap-2 border-t px-5 py-2 text-sm text-muted-foreground">
      <span className="truncate">
        {inventory.isOwner ? `${inventory._count.members + 1} kişi` : `Sahibi: ${inventory.owner.name}`}
      </span>
      {inventory.isOwner && (
        <div className="flex shrink-0 gap-1">
          <CreateInventoryDialog
            mode="edit"
            inventoryId={inventory.id}
            defaultValues={{ name: inventory.name, description: inventory.description }}
          />
          <ConfirmDelete
            trigger={
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${inventory.name} envanterini sil`}
                className="h-9 w-9 text-destructive hover:text-destructive"
              >
                <Trash2 />
              </Button>
            }
            title={`"${inventory.name}" silinsin mi?`}
            description="İçindeki tüm ürünler de silinir. Bu işlem geri alınamaz."
            onConfirm={() => deleteInventory(inventory.id)}
          />
        </div>
      )}
    </div>
  </article>
);

export default InventoryCard;
