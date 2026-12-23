import Link from "next/link";
import React from "react";
import { signOut } from "../../auth";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { daysLeft } from "@/lib/verification";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut, Settings } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import VerifyNotice from "./VerifyNotice";

const AppBar = async () => {
  const user = await getCurrentUser();
  const pendingCount = user?.isAdmin ? await db.user.count({ where: { pending: true } }) : 0;
  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />

          <div className="flex items-center gap-1">
            {user ? (
              <>
                <span className="mr-2 hidden max-w-48 truncate text-sm text-muted-foreground sm:block">
                  {user.name}
                </span>
                {user.isAdmin && (
                  <Button asChild variant="ghost" size="icon" className="relative">
                    <Link
                      href={pendingCount ? "/dashboard/clients" : "/dashboard"}
                      aria-label={pendingCount ? `Yönetim, ${pendingCount} kayıt onay bekliyor` : "Yönetim"}
                      title={pendingCount ? `${pendingCount} kayıt onay bekliyor` : "Yönetim"}
                    >
                      <LayoutDashboard />
                      {pendingCount > 0 && (
                        <span className="absolute right-0 top-0 min-w-4 rounded-full bg-signal px-1 text-center text-[11px] font-bold leading-4 text-brand">
                          {pendingCount}
                        </span>
                      )}
                    </Link>
                  </Button>
                )}
                <Button asChild variant="ghost" size="icon">
                  <Link href="/settings" aria-label="Ayarlar" title="Ayarlar">
                    <Settings />
                  </Link>
                </Button>
                <ThemeToggle />
                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                  }}
                >
                  <Button type="submit" variant="ghost" size="icon" aria-label="Çıkış yap" title="Çıkış yap">
                    <LogOut />
                  </Button>
                </form>
              </>
            ) : (
              <>
                <ThemeToggle />
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">Giriş yap</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      {user?.verifyBy && (
        <div className="border-b bg-signal text-brand">
          <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
            <VerifyNotice email={user.email} daysLeft={daysLeft(user.verifyBy)} />
          </div>
        </div>
      )}
    </>
  );
};

export default AppBar;
