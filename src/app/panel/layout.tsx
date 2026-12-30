import Link from "next/link";
import { Simbolo } from "@/app/simbolo";
import { installable } from "@/lib/pwa";

export const metadata = installable;

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return (
    <>
      <header className="mx-auto w-full max-w-3xl px-4 pt-6">
        <Link href="/panel" className="inline-flex items-center gap-2.5 text-sobre">
          <Simbolo className="size-9" />
          <span className="font-titulo text-lg font-semibold">Reseñas App</span>
        </Link>
      </header>
      {children}
    </>
  );
}
