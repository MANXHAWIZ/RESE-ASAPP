import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { googleReviewUrl } from "@/lib/google";
import { cleanEmployee } from "@/lib/slug";
import { appBaseUrl, reviewPath } from "@/lib/url";
import { GoogleReviews } from "./google-reviews";

export const metadata = { title: "Negocio · Reseñas App" };

const dateFmt = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" });

async function BusinessDetail({ params, searchParams }: PageProps<"/panel/[slug]">) {
  const { slug } = await params;
  const { e, google } = await searchParams;
  const store = getStore();
  const business = await store.getBusinessBySlug(slug);
  if (!business) notFound();

  const employee = cleanEmployee(typeof e === "string" ? e : null);
  const [stats, feedback, base] = await Promise.all([store.getStats(business.id), store.listFeedback(business.id), appBaseUrl()]);
  const publicUrl = base + reviewPath(business.slug, employee);
  const qr = `/api/qr/${business.slug}${employee ? `?e=${employee}&` : "?"}`;

  return (
    <>
      <h1 className="text-3xl font-bold text-zinc-900">{business.name}</h1>
      {business.city && <p className="text-zinc-500">{business.city}</p>}

      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        <Stat label="Visitas por QR/NFC" value={stats.visits} />
        <Stat label="Clics a Google" value={stats.googleClicks} />
        <Stat label="Mensajes privados" value={stats.feedback} />
      </div>

      <section className="mt-8 grid gap-6 rounded-2xl bg-white p-6 ring-1 ring-black/5 sm:grid-cols-[220px_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${qr}format=svg`} alt={`Código QR de ${business.name}`} width={220} height={220} className="rounded-xl ring-1 ring-zinc-200" />
        <div className="space-y-4">
          <div>
            <p className="text-sm text-zinc-500">Enlace del QR {employee && `(empleado: ${employee})`}</p>
            <a href={publicUrl} target="_blank" rel="noreferrer" className="break-all font-medium text-emerald-700 underline">
              {publicUrl}
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`${qr}format=png&download=1`} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              Descargar PNG
            </a>
            <a href={`${qr}format=svg&download=1`} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50">
              Descargar SVG (imprenta)
            </a>
          </div>
          <form className="flex flex-wrap items-end gap-2" action={`/panel/${business.slug}`}>
            <label className="grid gap-1 text-sm text-zinc-700">
              QR por empleado (opcional)
              <input name="e" defaultValue={employee ?? ""} placeholder="juan" className="rounded-xl border border-zinc-300 p-2" />
            </label>
            <button className="rounded-xl border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-50">Generar</button>
          </form>
          <p className="text-xs text-zinc-500">
            Para NFC: graba este mismo enlace en el sticker o tarjeta desde el celular. Botón de Google destino:{" "}
            <a href={googleReviewUrl(business)} target="_blank" rel="noreferrer" className="underline">
              {business.googlePlaceId ? "formulario de reseña" : "búsqueda en Google Maps (falta Place ID)"}
            </a>
            .
          </p>
        </div>
      </section>

      <Suspense fallback={<div className="mt-8 h-40 animate-pulse rounded-2xl bg-white" />}>
        <GoogleReviews business={business} notice={typeof google === "string" ? google : null} />
      </Suspense>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-zinc-800">Mensajes privados</h2>
        {feedback.length === 0 ? (
          <p className="text-zinc-500">Todavía no hay mensajes.</p>
        ) : (
          <ul className="space-y-3">
            {feedback.map((f) => (
              <li key={f.id} className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
                <div className="flex flex-wrap items-center gap-x-3 text-sm text-zinc-500">
                  {f.rating && <span className="text-amber-500">{"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}</span>}
                  <span>{dateFmt.format(new Date(f.createdAt))}</span>
                  {f.employee && <span>· {f.employee}</span>}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-zinc-900">{f.message}</p>
                {f.contact && <p className="mt-1 text-sm text-zinc-600">Contacto: {f.contact}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
      <p className="text-2xl font-bold text-zinc-900">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}

export default function BusinessPage(props: PageProps<"/panel/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <Link href="/panel" className="text-sm text-zinc-500 hover:text-zinc-800">← Volver al panel</Link>
      <div className="mt-4">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" />}>
          <BusinessDetail {...props} />
        </Suspense>
      </div>
    </main>
  );
}
