"use server";

import { requirePanel } from "@/lib/panel";
import { sendTo } from "@/lib/push/send";
import { parseTarget } from "@/lib/push/target";
import { getStore } from "@/lib/store";
import { DatabaseError } from "@/lib/store/db-error";
import { appBaseUrl } from "@/lib/url";

export type PushResult = { error?: string };

async function run(work: () => Promise<PushResult>): Promise<PushResult> {
  await requirePanel();
  try {
    return await work();
  } catch (err) {
    if (!(err instanceof DatabaseError)) throw err;
    console.error(err);
    return { error: err.message };
  }
}

export async function savePush(subscription: unknown): Promise<PushResult> {
  return run(async () => {
    const target = parseTarget(subscription);
    if (!target) return { error: "Este navegador no es compatible con los avisos. Prueba con Chrome o Safari." };
    await getStore().savePushTarget(target);
    return {};
  });
}

export async function removePush(endpoint: string): Promise<PushResult> {
  return run(async () => {
    await getStore().deletePushTarget(String(endpoint));
    return {};
  });
}

export async function testPush(endpoint: string): Promise<PushResult> {
  return run(async () => {
    const target = (await getStore().listPushTargets()).find((t) => t.endpoint === endpoint);
    const sent =
      target &&
      (await sendTo(target, { title: "¡Avisos activados!", body: "Así te llegarán los mensajes de tus clientes.", url: "/panel" }, await appBaseUrl()));
    return sent ? {} : { error: "No se pudo enviar el aviso. Desactiva los avisos y vuelve a activarlos." };
  });
}
