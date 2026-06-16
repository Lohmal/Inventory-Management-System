export type InventoryProps = {
  title: string;
  description: string;
  action: (formData: FormData) => Promise<{ error?: string } | undefined>;
  btnTitle: string;
  data?: Record<string, unknown>[];
  add?: string;
  selectedId?: string;
};

export type deleteBtnProps = {
  title: string;
  handleDelete: () => void | Promise<void>;
};

export type InventoryDataProps = {
  id: string;
  name: string;
  description: string;
  cost: number;
  lifeSpan: number;
  createdAt: Date;
  updatedAt: Date | null;
}[];
