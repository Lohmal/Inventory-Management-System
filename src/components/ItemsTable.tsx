"use client";

import { useMemo, useState } from "react";
import {
  Column,
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { deleteItem } from "@/actions/inventory";
import { toast } from "@/hooks/use-toast";
import AddItemDialog from "./AddItemDialog";

type Item = {
  id: string;
  name: string;
  description: string;
  category: string | null;
  quantity: number;
  price: number | null;
  createdBy: { name: string };
  updatedBy: { name: string } | null;
  createdAt: Date;
  updatedAt: Date;
  inventoryId: string;
};

const DeleteItemButton = ({ item }: { item: Item }) => {
  const handleDelete = async () => {
    const res = await deleteItem(item.id, item.inventoryId);
    if (res && "error" in res) toast({ title: res.error });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive h-8 w-8">
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete &quot;{item.name}&quot;?</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const formatPrice = (price: number | null) =>
  price === null
    ? "—"
    : new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(price);

const ItemDetailsDialog = ({
  item,
  onClose,
}: {
  item: Item | null;
  onClose: () => void;
}) => (
  <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
    <DialogContent>
      {item && (
        <>
          <DialogHeader>
            <DialogTitle>{item.name}</DialogTitle>
          </DialogHeader>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="font-medium text-muted-foreground">Açıklama</dt>
            <dd className="whitespace-pre-wrap break-words">{item.description}</dd>
            <dt className="font-medium text-muted-foreground">Kategori</dt>
            <dd>
              {item.category ? (
                <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
                  {item.category}
                </span>
              ) : (
                "—"
              )}
            </dd>
            <dt className="font-medium text-muted-foreground">Adet</dt>
            <dd>{item.quantity}</dd>
            <dt className="font-medium text-muted-foreground">Ücret</dt>
            <dd>{formatPrice(item.price)}</dd>
            <dt className="font-medium text-muted-foreground">Ekleyen</dt>
            <dd>{item.createdBy.name}</dd>
            {item.updatedBy && (
              <>
                <dt className="font-medium text-muted-foreground">Güncelleyen</dt>
                <dd>{item.updatedBy.name}</dd>
              </>
            )}
            <dt className="font-medium text-muted-foreground">Oluşturulma</dt>
            <dd>{new Date(item.createdAt).toLocaleString("tr-TR")}</dd>
            <dt className="font-medium text-muted-foreground">Son Güncelleme</dt>
            <dd>{new Date(item.updatedAt).toLocaleString("tr-TR")}</dd>
          </dl>
        </>
      )}
    </DialogContent>
  </Dialog>
);

const SortableHeader = ({
  column,
  children,
  center,
}: {
  column: Column<Item>;
  children: React.ReactNode;
  center?: boolean;
}) => {
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <div className={center ? "text-center" : undefined}>
      <Button variant="ghost" onClick={() => column.toggleSorting(sorted === "asc")}>
        {children} <Icon className="ml-2 h-3.5 w-3.5" />
      </Button>
    </div>
  );
};

const searchFilter: FilterFn<Item> = (row, _columnId, filterValue) => {
  const q = String(filterValue).toLowerCase();
  const item = row.original;
  return (
    item.name.toLowerCase().includes(q) ||
    item.description.toLowerCase().includes(q) ||
    (item.category ?? "").toLowerCase().includes(q)
  );
};

const getColumns = (categories: string[]): ColumnDef<Item>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => <SortableHeader column={column}>Name</SortableHeader>,
    cell: ({ row }) => <span className="font-medium">{row.getValue("name")}</span>,
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <span className="text-muted-foreground line-clamp-1 max-w-[200px]">
        {row.getValue("description")}
      </span>
    ),
  },
  {
    id: "category",
    accessorFn: (row) => row.category ?? undefined,
    header: ({ column }) => <SortableHeader column={column}>Kategori</SortableHeader>,
    filterFn: "equalsString",
    sortUndefined: "last",
    cell: ({ row }) => {
      const category = row.original.category;
      return category ? (
        <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
          {category}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    },
  },
  {
    accessorKey: "quantity",
    header: ({ column }) => (
      <SortableHeader column={column} center>
        Adet
      </SortableHeader>
    ),
    cell: ({ row }) => <div className="text-center">{row.getValue("quantity")}</div>,
  },
  {
    id: "price",
    accessorFn: (row) => row.price ?? undefined,
    header: ({ column }) => (
      <SortableHeader column={column} center>
        Ücret
      </SortableHeader>
    ),
    sortUndefined: "last",
    cell: ({ row }) => {
      const price = row.original.price;
      return (
        <div className="text-center">
          {price === null ? <span className="text-muted-foreground">—</span> : formatPrice(price)}
        </div>
      );
    },
  },
  {
    accessorKey: "createdBy",
    header: "Ekleyen",
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="text-xs">
          <p>{item.createdBy.name}</p>
          {item.updatedBy && (
            <p className="text-muted-foreground">güncelledi: {item.updatedBy.name}</p>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => <SortableHeader column={column}>Son Güncelleme</SortableHeader>,
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">
        {new Date(row.getValue("updatedAt")).toLocaleDateString("tr-TR")}
      </span>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
          <AddItemDialog
            inventoryId={item.inventoryId}
            mode="edit"
            itemId={item.id}
            categories={categories}
            defaultValues={{
              name: item.name,
              description: item.description,
              category: item.category,
              quantity: item.quantity,
              price: item.price,
            }}
          />
          <DeleteItemButton item={item} />
        </div>
      );
    },
  },
];

const ItemsTable = ({ items, inventoryId }: { items: Item[]; inventoryId: string }) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [detailItem, setDetailItem] = useState<Item | null>(null);

  const categories = useMemo(
    () =>
      Array.from(new Set(items.map((i) => i.category).filter((c): c is string => !!c))).sort(
        (a, b) => a.localeCompare(b, "tr")
      ),
    [items]
  );

  const columns = useMemo(() => getColumns(categories), [categories]);

  const table = useReactTable({
    data: items,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: searchFilter,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: { pagination: { pageSize: 10 } },
    state: { sorting, columnFilters, globalFilter },
  });

  const categoryFilter = (table.getColumn("category")?.getFilterValue() as string) ?? "all";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="İsim veya kategori ara..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-8"
          />
        </div>
        {categories.length > 0 && (
          <Select
            value={categoryFilter}
            onValueChange={(value) =>
              table.getColumn("category")?.setFilterValue(value === "all" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm kategoriler</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <AddItemDialog inventoryId={inventoryId} categories={categories} />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  onClick={() => setDetailItem(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No items yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>Toplam {table.getFilteredRowModel().rows.length} kayıt</span>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span>Sayfa başına</span>
            <Select
              value={String(table.getState().pagination.pageSize)}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 20, 30, 40, 50].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span>
            Sayfa {table.getPageCount() === 0 ? 0 : table.getState().pagination.pageIndex + 1} /{" "}
            {table.getPageCount()}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
              Next
            </Button>
          </div>
        </div>
      </div>

      <ItemDetailsDialog item={detailItem} onClose={() => setDetailItem(null)} />
    </div>
  );
};

export default ItemsTable;
