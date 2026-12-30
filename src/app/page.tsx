import Link from "next/link";
import { Simbolo } from "./simbolo";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
      <Simbolo className="size-20" />
      <p className="mt-6 font-semibold text-sobre-suave">Reseñas App · Colombia</p>
      <h1 className="mt-2 font-titulo text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
        Más reseñas en Google para tu negocio, con un simple QR.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-sobre-suave">
        Tus clientes escanean, califican y dejan su reseña en Google en segundos. Si quieren contarte algo en privado, también pueden.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/r/cafe-la-esquina" className="rounded-2xl bg-acento px-5 py-3 font-semibold text-acento-tinta hover:opacity-90">
          Ver página de ejemplo
        </Link>
        <Link href="/panel" className="rounded-2xl border border-sobre/40 px-5 py-3 font-semibold hover:bg-sobre/10">
          Ir al panel
        </Link>
      </div>
    </main>
  );
}
