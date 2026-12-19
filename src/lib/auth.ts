/**
 * Protección simple del panel con usuario/contraseña (HTTP Basic).
 * Es provisional: cuando haya cuentas de clientes se reemplaza por Supabase Auth.
 */
export type PanelAuthResult = "ok" | "denied" | "not-configured";

export function checkPanelAuth(authorization: string | null): PanelAuthResult {
  const password = process.env.PANEL_PASSWORD;
  if (!password) {
    // En desarrollo local se permite entrar sin contraseña; en producción no.
    return process.env.NODE_ENV === "production" ? "not-configured" : "ok";
  }
  if (!authorization?.startsWith("Basic ")) return "denied";
  let decoded = "";
  try {
    decoded = atob(authorization.slice(6));
  } catch {
    return "denied";
  }
  const given = decoded.slice(decoded.indexOf(":") + 1);
  return timingSafeEqual(given, password) ? "ok" : "denied";
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
