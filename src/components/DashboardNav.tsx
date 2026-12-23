"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { title: "Genel bakış", href: "/dashboard" },
  { title: "Kullanıcılar", href: "/dashboard/clients" },
];

const DashboardNav = () => {
  const pathname = usePathname();
  return (
    <nav aria-label="Yönetim" className="mb-8 flex gap-6 border-b">
      {links.map(({ title, href }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 py-3 text-sm font-medium transition-colors",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {title}
          </Link>
        );
      })}
    </nav>
  );
};

export default DashboardNav;
