import { LayoutDashboard, User, Settings } from "lucide-react";

export const sidebar = [
  { title: "Overview", link: "/dashboard", icon: <LayoutDashboard /> },
  { title: "Users", link: "/dashboard/clients", icon: <User /> },
  { title: "Settings", link: "/settings", icon: <Settings /> },
];
