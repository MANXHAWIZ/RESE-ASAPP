import type { Metadata, Viewport } from "next";
import { Geist, Outfit } from "next/font/google";
import { COLOR_FONDO, TEMA } from "@/lib/marca";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Reseñas App",
  description: "Consigue más reseñas en Google con QR y NFC.",
};

export const viewport: Viewport = { themeColor: COLOR_FONDO };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" data-tema={TEMA} className={`${geistSans.variable} ${outfit.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-fondo font-sans text-sobre">{children}</body>
    </html>
  );
}
