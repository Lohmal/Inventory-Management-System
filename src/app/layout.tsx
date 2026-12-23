import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Providers from "@/lib/Providers";

// latin-ext carries ğ, ş and İ
const archivo = Archivo({ subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "IMS · Envanter takibi", template: "%s · IMS" },
  description: "Envanterlerinizi ekibinizle birlikte tutun: ne var, kaç tane var, kim ekledi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={archivo.className}>
        <Providers>
          <Toaster />
          {children}
        </Providers>
      </body>
    </html>
  );
}
