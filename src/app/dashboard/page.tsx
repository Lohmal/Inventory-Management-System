import React from "react";
import { db } from "@/lib/db";
import { Users, Package, Layers } from "lucide-react";

const Dashboard = async () => {
  const [userCount, inventoryCount, itemCount] = await Promise.all([
    db.user.count(),
    db.inventory.count(),
    db.inventoryItem.count(),
  ]);

  const stats = [
    { label: "Total Users", value: userCount, icon: Users },
    { label: "Total Inventories", value: inventoryCount, icon: Layers },
    { label: "Total Items", value: itemCount, icon: Package },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-lg border bg-card p-6 flex items-center gap-4">
            <div className="rounded-md bg-primary/10 p-3">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-3xl font-bold">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
