import "server-only";
import { cookies } from "next/headers";
import { checkPanelAuth, SESSION_COOKIE } from "./auth";

/** Las Server Actions del panel vuelven a verificar la sesión (no basta con el proxy). */
export async function requirePanel(): Promise<void> {
  if (checkPanelAuth((await cookies()).get(SESSION_COOKIE)?.value) !== "ok") {
    throw new Error("No autorizado");
  }
}
