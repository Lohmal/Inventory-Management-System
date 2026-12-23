import Logo from "@/components/Logo";
import ShelfArt from "@/components/ShelfArt";
import ThemeToggle from "@/components/ThemeToggle";

const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="grid min-h-dvh lg:grid-cols-2">
    <div className="flex flex-col px-6 py-5 sm:px-10">
      <header className="flex items-center justify-between">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        {children}
      </main>
    </div>

    <aside className="hidden flex-col gap-12 bg-brand p-12 text-white lg:flex">
      <p className="max-w-md text-balance text-4xl font-semibold leading-tight tracking-tight">
        Rafta ne varsa listede de o olsun.
      </p>
      <ShelfArt className="min-h-0 flex-1" />
    </aside>
  </div>
);

export default AuthLayout;
