import { getStore } from "@/lib/store";
import { cleanEmployee } from "@/lib/slug";

const ALLOWED = new Set(["visit", "google_click"]);

/** Registra visitas a la página de reseña y clics en "Dejar reseña en Google". */
export async function POST(request: Request) {
  let body: { slug?: unknown; type?: unknown; e?: unknown };
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof body.slug !== "string" || typeof body.type !== "string" || !ALLOWED.has(body.type)) {
    return new Response(null, { status: 400 });
  }
  const store = getStore();
  const business = await store.getBusinessBySlug(body.slug);
  if (!business) return new Response(null, { status: 404 });
  await store.recordEvent(
    business.id,
    body.type as "visit" | "google_click",
    cleanEmployee(typeof body.e === "string" ? body.e : null),
  );
  return new Response(null, { status: 204 });
}
