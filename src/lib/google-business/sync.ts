import "server-only";
import { getStore } from "../store";
import type { Business } from "../types";
import { getSummary, listReviews } from "./api";
import { GoogleError, RECONNECT } from "./error";
import { accessToken } from "./oauth";

/** Copia a la base las reseñas actuales de Google (nuevas, editadas y borradas). */
export async function syncReviews(business: Business): Promise<void> {
  if (!business.googleLocation) throw new GoogleError("Primero elige cuál es este negocio en Google.");
  const store = getStore();
  const connection = (await store.listGoogleConnections()).find((c) => c.id === business.googleConnectionId);
  if (!connection) throw new GoogleError(RECONNECT);
  const token = await accessToken(connection.refreshTokenEncrypted);
  const [{ reviews, complete }, summary] = await Promise.all([
    listReviews(token, business.googleLocation),
    getSummary(token, business.googleLocation),
  ]);
  await store.saveGoogleReviews(business.id, { reviews, complete, ...summary });
}
