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
      <h1 className="font-titulo text-4xl font-bold tracking-tight text-sobre">{business.name}</h1>
      {business.city && <p className="mt-1 text-sobre-suave">{business.city}</p>}

      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        <Stat label="Visitas por QR/NFC" value={stats.visits} />
        <Stat label="Clics a Google" value={stats.googleClicks} />
        <Stat label="Mensajes privados" value={stats.feedback} />
      </div>

      <section className="mt-8 grid gap-6 rounded-3xl bg-tarjeta p-6  sm:grid-cols-[220px_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${qr}format=svg`} alt={`Código QR de ${business.name}`} width={220} height={220} className="rounded-xl ring-1 ring-borde" />
        <div className="space-y-4">
          <div>
            <p className="text-sm text-tinta-suave">Enlace del QR {employee && `(empleado: ${employee})`}</p>
            <a href={publicUrl} target="_blank" rel="noreferrer" className="break-all font-medium text-enlace underline">
              {publicUrl}
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`${qr}format=png&download=1`} className="rounded-xl bg-marca px-4 py-2 text-sm font-semibold text-marca-tinta hover:opacity-90">
              Descargar PNG
            </a>
            <a href={`${qr}format=svg&download=1`} className="rounded-xl border border-borde px-4 py-2 text-sm font-semibold text-tinta hover:bg-relleno">
              Descargar SVG (imprenta)
            </a>
          </div>
          <form className="flex flex-wrap items-end gap-2" action={`/panel/${business.slug}`}>
            <label className="grid gap-1 text-sm text-tinta">
              QR por empleado (opcional)
              <input name="e" defaultValue={employee ?? ""} placeholder="juan" className="rounded-xl border border-borde bg-white p-2" />
            </label>
            <button className="rounded-xl border border-borde px-4 py-2 text-sm hover:bg-relleno">Generar</button>
          </form>
          <p className="text-xs text-tinta-suave">
            Para NFC: graba este mismo enlace en el sticker o tarjeta desde el celular. Botón de Google destino:{" "}
            <a href={googleReviewUrl(business)} target="_blank" rel="noreferrer" className="underline">
              {business.googlePlaceId ? "formulario de reseña" : "búsqueda en Google Maps (falta Place ID)"}
            </a>
            .
          </p>
        </div>
      </section>

      <Suspense fallback={<div className="mt-8 h-40 animate-pulse rounded-3xl bg-sobre/10" />}>
        <GoogleReviews business={business} notice={typeof google === "string" ? google : null} />
      </Suspense>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-sobre">Mensajes privados</h2>
        {feedback.length === 0 ? (
          <p className="text-sobre-suave">Todavía no hay mensajes.</p>
        ) : (
          <ul className="space-y-3">
            {feedback.map((f) => (
              <li key={f.id} className="rounded-3xl bg-tarjeta p-4">
                <div className="flex flex-wrap items-center gap-x-3 text-sm text-tinta-suave">
                  {f.rating && <span className="text-estrella">{"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}</span>}
                  <span>{dateFmt.format(new Date(f.createdAt))}</span>
                  {f.employee && <span>· {f.employee}</span>}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-tinta">{f.message}</p>
                {f.contact && <p className="mt-1 text-sm text-tinta-suave">Contacto: {f.contact}</p>}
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
    <div className="rounded-3xl bg-tarjeta p-4">
      <p className="font-titulo text-4xl font-bold text-tinta">{value}</p>
      <p className="text-xs text-tinta-suave">{label}</p>
    </div>
  );
}

export default function BusinessPage(props: PageProps<"/panel/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <Link href="/panel" className="text-sm font-medium text-sobre-suave hover:text-sobre">← Volver al panel</Link>
      <div className="mt-4">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-sobre/10" />}>
          <BusinessDetail {...props} />
        </Suspense>
      </div>
    </main>
  );
}
