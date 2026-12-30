import "server-only";
import { generateVAPIDKeys, sendNotification, WebPushError } from "web-push";
import { getStore } from "../store";
import type { PushKeys, PushTarget } from "../types";

export type Notice = { title: string; body: string; url: string };

/** Llaves con las que la app firma sus avisos. Se crean solas la primera vez. */
export function pushKeys(): Promise<PushKeys> {
  return getStore().getPushKeys(generateVAPIDKeys);
}

/** Envía el aviso a un celular. Devuelve false si no se pudo entregar. */
export async function sendTo(target: PushTarget, notice: Notice, appUrl: string): Promise<boolean> {
  const keys = await pushKeys();
  try {
    await sendNotification(
      { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
      JSON.stringify(notice),
      { vapidDetails: { subject: appUrl, ...keys }, urgency: "high", TTL: 3 * 24 * 60 * 60, timeout: 10_000 },
    );
    return true;
  } catch (err) {
    // 404/410: desinstalaron la app o quitaron el permiso.
    if (err instanceof WebPushError && (err.statusCode === 404 || err.statusCode === 410)) {
      await getStore().deletePushTarget(target.endpoint);
    } else {
      console.error("No se pudo enviar el aviso", err instanceof WebPushError ? `${err.statusCode} ${err.body}` : err);
    }
    return false;
  }
}

/** Avisa a todos los celulares que activaron los avisos. Nunca lanza error: un aviso fallido no debe afectar al cliente. */
export async function notifyAll(notice: Notice, appUrl: string): Promise<void> {
  try {
    const targets = await getStore().listPushTargets();
    await Promise.all(targets.map((t) => sendTo(t, notice, appUrl)));
  } catch (err) {
    console.error("No se pudieron enviar los avisos", err);
  }
}
