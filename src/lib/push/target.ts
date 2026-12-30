import type { PushTarget } from "../types";

// Servicios de avisos de Chrome/Android, iPhone, Firefox y Edge. La app no envía nada a otras direcciones.
const HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;

/** Valida lo que envía el navegador al activar los avisos. */
export function parseTarget(input: unknown): PushTarget | null {
  const sub = input as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
  const { endpoint, keys } = sub ?? {};
  if (typeof endpoint !== "string" || endpoint.length > 2000 || !URL.canParse(endpoint)) return null;
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || url.port || !HOSTS.test(url.hostname)) return null;
  const p256dh = keys?.p256dh;
  const auth = keys?.auth;
  if (typeof p256dh !== "string" || Buffer.from(p256dh, "base64url").length !== 65) return null;
  if (typeof auth !== "string" || Buffer.from(auth, "base64url").length !== 16) return null;
  return { endpoint, p256dh, auth };
}
