import { headers } from "next/headers";

/** URL pública de la app: NEXT_PUBLIC_APP_URL o, si no está, la del request actual. */
export async function appBaseUrl(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export function reviewPath(slug: string, employee?: string | null): string {
  return employee ? `/r/${slug}?e=${encodeURIComponent(employee)}` : `/r/${slug}`;
}
