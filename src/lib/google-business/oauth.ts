import "server-only";
import { decryptToken, encryptToken } from "./crypto";
import { GoogleError, RECONNECT } from "./error";

const BUSINESS_SCOPE = "https://www.googleapis.com/auth/business.manage";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
export const CALLBACK_PATH = "/panel/google/callback";
export const STATE_COOKIE = "google_oauth_state";

export function isGoogleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

function credentials() {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!id || !secret) throw new GoogleError("Faltan GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en Vercel.");
  return { id, secret };
}

export function consentUrl(redirectUri: string, state: string): string {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: credentials().id,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: `openid email ${BUSINESS_SCOPE}`,
    access_type: "offline",
    // Sin "consent", Google no vuelve a entregar el permiso permanente al reconectar.
    prompt: "consent select_account",
    state,
  }).toString();
  return url.toString();
}

type TokenResponse = { access_token?: string; refresh_token?: string; id_token?: string; scope?: string; error?: string };

async function requestToken(params: Record<string, string>): Promise<TokenResponse> {
  const { id, secret } = credentials();
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ ...params, client_id: id, client_secret: secret }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = (await res.json().catch(() => ({}))) as TokenResponse;
  if (body.error === "invalid_grant") throw new GoogleError(RECONNECT);
  if (!res.ok || !body.access_token) {
    throw new GoogleError("Google no aceptó la conexión. Revisa las credenciales de Google en Vercel.", body.error ?? res.status);
  }
  return body;
}

/** Cambia el código que devuelve Google por un permiso permanente, ya cifrado para guardarlo. */
export async function exchangeCode(code: string, redirectUri: string): Promise<{ email: string; refreshTokenEncrypted: string }> {
  const token = await requestToken({ grant_type: "authorization_code", code, redirect_uri: redirectUri });
  if (!token.scope?.split(" ").includes(BUSINESS_SCOPE)) {
    throw new GoogleError("Faltó marcar el permiso para administrar el Perfil de Negocio. Conecta de nuevo y acéptalo.");
  }
  if (!token.refresh_token || !token.id_token) throw new GoogleError("Google no entregó el permiso completo. Conecta de nuevo.");
  // El id_token llega directo de Google por HTTPS, así que no hace falta verificar su firma.
  const claims = JSON.parse(Buffer.from(token.id_token.split(".")[1] ?? "", "base64url").toString("utf8")) as { email?: string };
  if (!claims.email) throw new GoogleError("Google no indicó qué cuenta se conectó. Conecta de nuevo.");
  return { email: claims.email, refreshTokenEncrypted: encryptToken(token.refresh_token, credentials().secret) };
}

export async function accessToken(refreshTokenEncrypted: string): Promise<string> {
  let refreshToken: string;
  try {
    refreshToken = decryptToken(refreshTokenEncrypted, credentials().secret);
  } catch (err) {
    if (err instanceof GoogleError) throw err;
    throw new GoogleError(RECONNECT, err);
  }
  return (await requestToken({ grant_type: "refresh_token", refresh_token: refreshToken })).access_token!;
}
