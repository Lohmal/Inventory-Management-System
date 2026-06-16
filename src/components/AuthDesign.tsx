import Link from "next/link";
import { LogsIcon, Package, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "./ThemeToggle";

const features = [
  { icon: Package, title: "Inventory Tracking", desc: "Create and manage inventory groups with ease." },
  { icon: Users, title: "Team Collaboration", desc: "Invite members and work together in real time." },
  { icon: BarChart3, title: "Item Details", desc: "Track quantity, price, and who added each item." },
];

const AuthDesign = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full text-center space-y-6">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="rounded-xl bg-primary p-3">
            <LogsIcon className="h-8 w-8 text-primary-foreground" />
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          Inventory Management
          <span className="block text-muted-foreground text-2xl sm:text-3xl font-normal mt-2">
            Simple. Fast. Collaborative.
          </span>
        </h1>

        <p className="text-muted-foreground text-lg max-w-lg mx-auto">
          Organize your inventories, track items, and collaborate with your team — all in one place.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
          <Link href="/signup">
            <Button size="lg" className="w-full sm:w-auto px-8">
              Get Started
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="w-full sm:w-auto px-8">
              Sign In
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border bg-card p-5 text-left space-y-2">
              <div className="rounded-md bg-primary/10 w-fit p-2">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <h3 className="font-semibold text-sm">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AuthDesign;
