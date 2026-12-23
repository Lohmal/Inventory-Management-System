import Link from "next/link";
import { Button } from "@/components/ui/button";
import ShelfArt from "./ShelfArt";

const features = [
  {
    title: "Her yer için ayrı envanter",
    desc: "Depo, ofis, atölye. Her birini kendi listesinde tutun, ürünleri kategorilere ayırın.",
  },
  {
    title: "Ekiple ortak liste",
    desc: "Hesabı olan ekip arkadaşlarınızı e-postasıyla ekleyin, aynı listeyi birlikte güncelleyin.",
  },
  {
    title: "Kim ekledi, kim değiştirdi",
    desc: "Her üründe adet ve fiyatın yanında ekleyen ve son güncelleyen kişi de yazar.",
  },
];

const AuthDesign = () => (
  <main>
    <section className="bg-brand text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-12 sm:py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Neyiniz var, kaç tane, tek listede.
          </h1>
          <p className="mt-6 max-w-md text-lg text-white/80">
            Ürünlerinizi envanterlere ayırın, adet ve fiyatlarını girin, listeyi ekibinizle birlikte
            güncel tutun.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-signal text-brand hover:bg-signal/90">
              <Link href="/signup">Hesap oluştur</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/login">Giriş yap</Link>
            </Button>
          </div>
        </div>
        <ShelfArt className="h-64 sm:h-80 lg:h-[26rem]" />
      </div>
    </section>

    <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3">
      {features.map(({ title, desc }) => (
        <div key={title}>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-2 text-muted-foreground">{desc}</p>
        </div>
      ))}
    </section>
  </main>
);

export default AuthDesign;
