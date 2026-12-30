import "server-only";
import type { GoogleReview } from "../types";
import { GoogleError, RECONNECT } from "./error";

const INFO = "https://mybusinessbusinessinformation.googleapis.com/v1";
const REVIEWS = "https://businessprofilereviews.googleapis.com/v1alpha";
/** Tope de seguridad: 100 páginas de 50 reseñas. */
const MAX_PAGES = 100;

export type GoogleLocation = { name: string; title: string; address: string | null; placeId: string | null };

async function get<T>(url: string, token: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (res.ok) return (await res.json()) as T;
  const detail = (await res.text()).slice(0, 500);
  if (res.status === 401) throw new GoogleError(RECONNECT, detail);
  if (res.status === 429) {
    throw new GoogleError("Google no permite más consultas ahora. Si la solicitud de acceso a la API sigue en revisión, hay que esperar a que la aprueben.", detail);
  }
  if (res.status === 403) {
    throw new GoogleError("Google no dio acceso. Revisa que la API esté aprobada y activada, y que esta cuenta administre el negocio.", detail);
  }
  if (res.status === 404) throw new GoogleError("Google no encontró este negocio en la cuenta conectada.", detail);
  throw new GoogleError("Google no respondió bien. Intenta de nuevo en unos minutos.", detail);
}

type LocationsPage = {
  locations?: {
    name: string;
    title?: string;
    storefrontAddress?: { addressLines?: string[]; locality?: string };
    metadata?: { placeId?: string };
  }[];
  nextPageToken?: string;
};

/** Negocios que administra la cuenta conectada. */
export async function listLocations(token: string): Promise<GoogleLocation[]> {
  const out: GoogleLocation[] = [];
  let pageToken = "";
  for (let i = 0; i < MAX_PAGES; i++) {
    const q = new URLSearchParams({ readMask: "name,title,storefrontAddress,metadata", pageSize: "100", orderBy: "title" });
    if (pageToken) q.set("pageToken", pageToken);
    const page = await get<LocationsPage>(`${INFO}/accounts/-/locations?${q}`, token);
    for (const l of page.locations ?? []) {
      const address = [...(l.storefrontAddress?.addressLines ?? []), l.storefrontAddress?.locality].filter(Boolean).join(", ");
      out.push({ name: l.name, title: l.title ?? l.name, address: address || null, placeId: l.metadata?.placeId ?? null });
    }
    if (!page.nextPageToken) break;
    pageToken = page.nextPageToken;
  }
  return out;
}

type ReviewsPage = {
  reviews?: {
    name: string;
    reviewId?: string;
    reviewer?: { displayName?: string };
    starRating?: number;
    comment?: string;
    createTime: string;
    updateTime?: string;
    reviewReply?: { comment?: string };
  }[];
  nextPageToken?: string;
};

/** Todas las reseñas del negocio. `complete` es false si se llegó al tope de páginas. */
export async function listReviews(token: string, location: string): Promise<{ reviews: GoogleReview[]; complete: boolean }> {
  // Map: si entra una reseña mientras se leen las páginas, la misma puede salir dos veces.
  const byId = new Map<string, GoogleReview>();
  let pageToken = "";
  for (let i = 0; i < MAX_PAGES; i++) {
    const q = new URLSearchParams({ pageSize: "50" });
    if (pageToken) q.set("pageToken", pageToken);
    const page = await get<ReviewsPage>(`${REVIEWS}/${location}/reviews?${q}`, token);
    for (const r of page.reviews ?? []) {
      if (!r.starRating) continue;
      const id = r.reviewId ?? r.name.split("/").pop()!;
      byId.set(id, {
        reviewId: id,
        rating: r.starRating,
        comment: r.comment || null,
        author: r.reviewer?.displayName || null,
        reply: r.reviewReply?.comment || null,
        createdAt: r.createTime,
        updatedAt: r.updateTime ?? r.createTime,
      });
    }
    if (!page.nextPageToken) return { reviews: [...byId.values()], complete: true };
    pageToken = page.nextPageToken;
  }
  return { reviews: [...byId.values()], complete: false };
}

export async function getSummary(token: string, location: string): Promise<{ rating: number | null; count: number }> {
  const s = await get<{ averageRating?: number; reviewCount?: number }>(`${REVIEWS}/${location}/reviewSummary`, token);
  return { rating: s.averageRating || null, count: s.reviewCount ?? 0 };
}
