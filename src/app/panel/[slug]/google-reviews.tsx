import type { ReactNode } from "react";
import { listLocations } from "@/lib/google-business/api";
import { GoogleError } from "@/lib/google-business/error";
import { accessToken, isGoogleConfigured } from "@/lib/google-business/oauth";
import { getStore } from "@/lib/store";
import { DatabaseError } from "@/lib/store/db-error";
import type { Business, GoogleReview } from "@/lib/types";
import { LinkLocationForm, RefreshForm, type LocationOption } from "./google-forms";

const dateFmt = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: "America/Bogota" });
const dateTimeFmt = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" });
const ratingFmt = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const NOTICES: Record<string, string> = {
  cancelado: "No se conectó Google porque se canceló el permiso.",
  vencido: "La conexión con Google tardó demasiado. Intenta de nuevo.",
  error: "No se pudo conectar Google. Al autorizar, marca el permiso para administrar tu Perfil de Negocio e intenta de nuevo.",
};

export async function GoogleReviews({ business, notice }: { business: Business; notice: string | null }) {
  let content: ReactNode;
  try {
    content = await sectionFor(business);
  } catch (err) {
    if (!(err instanceof GoogleError || err instanceof DatabaseError)) throw err;
    console.error(err);
    content = (
      <>
        <p className="text-sm text-red-700">{err.message}</p>
        {err instanceof GoogleError && <ConnectLink slug={business.slug} label="Volver a conectar" />}
      </>
    );
  }
  return (
    <section className="mt-8 rounded-3xl bg-tarjeta p-6">
      <h2 className="mb-3 text-lg font-semibold text-tinta">Reseñas de Google</h2>
      {notice && NOTICES[notice] && <p role="alert" className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{NOTICES[notice]}</p>}
      {content}
    </section>
  );
}

async function sectionFor(business: Business): Promise<ReactNode> {
  if (!isGoogleConfigured()) {
    return <p className="text-sm text-tinta-suave">Aquí verás tus reseñas de Google cuando esté lista la conexión. Falta que Google apruebe el acceso.</p>;
  }
  const store = getStore();
  if (business.googleLocation && business.googleConnectionId) {
    return <ReviewList business={business} reviews={await store.listGoogleReviews(business.id, 50)} />;
  }
  const connections = await store.listGoogleConnections();
  if (connections.length === 0) {
    return (
      <>
        <p className="text-sm text-tinta-suave">Conecta la cuenta de Google que administra este negocio para ver aquí cada reseña.</p>
        <ConnectLink slug={business.slug} label="Conectar con Google" />
      </>
    );
  }
  const options: LocationOption[] = [];
  const failed: string[] = [];
  for (const c of connections) {
    try {
      for (const l of await listLocations(await accessToken(c.refreshTokenEncrypted))) {
        options.push({ value: `${c.id}|${l.name}`, label: l.address ? `${l.title} · ${l.address}` : l.title });
      }
    } catch (err) {
      if (!(err instanceof GoogleError)) throw err;
      console.error(err);
      failed.push(`${c.email}: ${err.message}`);
    }
  }
  return (
    <>
      {failed.map((f) => <p key={f} className="mb-2 text-sm text-red-700">{f}</p>)}
      {options.length > 0 ? (
        <LinkLocationForm slug={business.slug} options={options} />
      ) : (
        failed.length === 0 && <p className="text-sm text-tinta-suave">La cuenta conectada no administra ningún negocio en Google.</p>
      )}
      <ConnectLink slug={business.slug} label="Conectar otra cuenta de Google" />
    </>
  );
}

function ConnectLink({ slug, label }: { slug: string; label: string }) {
  // <a> y no <Link>: esta ruta sale hacia Google y no se debe precargar.
  return (
    <a href={`/panel/google/connect?negocio=${slug}`} className="mt-4 inline-block rounded-xl border border-borde px-4 py-2 text-sm font-semibold text-tinta hover:bg-relleno">
      {label}
    </a>
  );
}

function ReviewList({ business, reviews }: { business: Business; reviews: GoogleReview[] }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {business.googleRating !== null && (
            <p className="text-2xl font-bold text-tinta">
              {ratingFmt.format(business.googleRating)} <span className="text-estrella" aria-hidden>★</span>
              <span className="ml-2 text-sm font-normal text-tinta-suave">{business.googleReviewCount} reseñas</span>
            </p>
          )}
          <p className="text-xs text-tinta-suave">
            {business.googleSyncedAt ? `Actualizado: ${dateTimeFmt.format(new Date(business.googleSyncedAt))}` : "Aún no se han traído las reseñas."}
          </p>
        </div>
        <RefreshForm slug={business.slug} />
      </div>
      {reviews.length === 0 ? (
        business.googleSyncedAt && <p className="mt-4 text-tinta-suave">Este negocio aún no tiene reseñas en Google.</p>
      ) : (
        <ul className="mt-4 divide-y divide-borde/60">
          {reviews.map((r) => (
            <li key={r.reviewId} className="py-4">
              <div className="flex flex-wrap items-center gap-x-3 text-sm text-tinta-suave">
                <span role="img" aria-label={`${r.rating} de 5 estrellas`} className="text-estrella">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                <span className="font-medium text-tinta">{r.author ?? "Usuario de Google"}</span>
                <span>{dateFmt.format(new Date(r.createdAt))}</span>
                {!r.reply && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800">Sin responder</span>}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-tinta">{r.comment ?? <span className="text-tinta-suave">Solo dejó estrellas.</span>}</p>
              {r.reply && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-relleno p-3 text-sm text-tinta">Tu respuesta: {r.reply}</p>}
            </li>
          ))}
        </ul>
      )}
      {(business.googleReviewCount ?? 0) > reviews.length && reviews.length > 0 && (
        <p className="mt-2 text-xs text-tinta-suave">Mostrando las {reviews.length} más recientes.</p>
      )}
      <ConnectLink slug={business.slug} label="Volver a conectar Google" />
    </>
  );
}
