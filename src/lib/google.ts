import type { Business } from "./types";

/**
 * Enlace para dejar reseña en Google.
 * Con Place ID abre directo el formulario de reseña; sin él, busca el negocio en Google Maps.
 */
export function googleReviewUrl(business: Pick<Business, "name" | "city" | "googlePlaceId">): string {
  if (business.googlePlaceId) {
    return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(business.googlePlaceId)}`;
  }
  const query = [business.name, business.city].filter(Boolean).join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
