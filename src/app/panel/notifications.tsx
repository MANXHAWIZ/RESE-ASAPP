import { pushKeys } from "@/lib/push/send";
import { DatabaseError } from "@/lib/store/db-error";
import { NotificationsCard } from "./notifications-card";

/** Carga la llave pública y muestra la tarjeta para activar los avisos en este celular. */
export async function Notifications() {
  let publicKey: string;
  try {
    ({ publicKey } = await pushKeys());
  } catch (err) {
    if (!(err instanceof DatabaseError)) throw err;
    console.error(err);
    return <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">Avisos en el celular: {err.message}</p>;
  }
  return <NotificationsCard publicKey={publicKey} />;
}
