import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Protección simple del panel: una contraseña y una cookie firmada que dura varios meses,
 * para que la app instalada en el celular no la pida cada vez que se abre.
 * Es provisional: cuando haya cuentas de clientes se reemplaza por Supabase Auth.
 */
export type PanelAuthResult = "ok" | "denied" | "not-configured";

export const SESSION_COOKIE = "panel_session";
export const SESSION_SECONDS = 180 * 24 * 60 * 60;

/** Firmada con la contraseña: al cambiarla se cierran todas las sesiones. */
function sign(expires: string, password: string): string {
  return createHmac("sha256", password).update(`resenas-app/panel-session/v1:${expires}`).digest("base64url");
}

function same(a: string, b: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function checkPanelAuth(session: string | undefined): PanelAuthResult {
  const password = process.env.PANEL_PASSWORD;
  if (!password) {
    // En desarrollo local se permite entrar sin contraseña; en producción no.
    return process.env.NODE_ENV === "production" ? "not-configured" : "ok";
  }
  const [expires = "", signature = ""] = (session ?? "").split(".");
  if (!same(signature, sign(expires, password))) return "denied";
  return Number(expires) > Date.now() ? "ok" : "denied";
}

/** Valor de la cookie si la contraseña es correcta; null si no. */
export function createSession(given: string): string | null {
  const password = process.env.PANEL_PASSWORD;
  if (!password || !same(given, password)) return null;
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, password)}`;
}

/** Solo se vuelve a páginas del panel, nunca a otro sitio. */
export function safePanelPath(path: unknown): string {
  return typeof path === "string" && /^\/panel(\/[a-z0-9-]+)?$/.test(path) ? path : "/panel";
}
