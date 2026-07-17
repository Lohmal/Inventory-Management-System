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
          {price === null ? (
            <span className="text-muted-foreground">—</span>
          ) : (
            new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(price)
          )}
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
        <div className="flex gap-1">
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
                <TableRow key={row.id}>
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

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{table.getFilteredRowModel().rows.length} item(s)</span>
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
  );
};

export default ItemsTable;
