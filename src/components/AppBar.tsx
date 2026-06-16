import Link from "next/link";
import React from "react";
import { auth, signOut } from "../../auth";
import { Button } from "@/components/ui/button";
import { LogsIcon, Settings } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const AppBar = async () => {
  const session = await auth();
  return (
    <header className="flex justify-between w-full h-14 lg:h-16 items-center border-b bg-background px-6 sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <LogsIcon className="h-5 w-5" />
        <span>IMS</span>
      </Link>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        {session?.user ? (
          <>
            <Link href="/settings">
              <Button variant="ghost" size="icon" aria-label="Settings">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>
            <span className="text-sm text-muted-foreground hidden sm:block">
              {session.user.name}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <Button type="submit" variant="outline" size="sm">
                Sign Out
              </Button>
            </form>
          </>
        ) : (
          <div className="flex gap-2">
            <Link href="/signup">
              <Button variant="outline" size="sm">Sign Up</Button>
            </Link>
            <Link href="/login">
              <Button size="sm">Sign In</Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default AppBar;
