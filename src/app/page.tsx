import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Reseñas App · Colombia</p>
      <h1 className="mt-2 text-4xl font-bold leading-tight text-zinc-900 sm:text-5xl">
        Más reseñas en Google para tu negocio, con un simple QR.
      </h1>
      <p className="mt-4 text-lg text-zinc-600">
        Tus clientes escanean, califican y dejan su reseña en Google en segundos. Si quieren contarte algo en privado, también pueden.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/r/cafe-la-esquina" className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">
          Ver página de ejemplo
        </Link>
        <Link href="/panel" className="rounded-xl border border-zinc-300 px-5 py-3 font-semibold text-zinc-800 hover:bg-white">
          Ir al panel
        </Link>
      </div>
    </main>
  );
}
