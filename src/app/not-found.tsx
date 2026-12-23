import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Bu sayfa bulunamadı</h1>
      <p className="mb-6 mt-2 text-muted-foreground">
        Silinmiş olabilir ya da görüntüleme yetkiniz yoktur.
      </p>
      <Button asChild>
        <Link href="/">Ana sayfaya dön</Link>
      </Button>
    </main>
  );
}
