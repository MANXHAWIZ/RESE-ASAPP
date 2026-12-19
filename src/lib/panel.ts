import "server-only";
import { headers } from "next/headers";
import { checkPanelAuth } from "./auth";

/** Las Server Actions del panel vuelven a verificar la contraseña (no basta con el proxy). */
export async function requirePanel(): Promise<void> {
  const h = await headers();
  if (checkPanelAuth(h.get("authorization")) !== "ok") {
    throw new Error("No autorizado");
  }
}
