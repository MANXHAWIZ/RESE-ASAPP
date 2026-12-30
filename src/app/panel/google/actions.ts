"use server";

import { revalidatePath } from "next/cache";
import { listLocations } from "@/lib/google-business/api";
import { GoogleError } from "@/lib/google-business/error";
import { accessToken } from "@/lib/google-business/oauth";
import { syncReviews } from "@/lib/google-business/sync";
import { requirePanel } from "@/lib/panel";
import { getStore } from "@/lib/store";
import { DatabaseError } from "@/lib/store/db-error";

export type GoogleState = { error?: string };

async function run(slug: string, work: () => Promise<void>): Promise<GoogleState> {
  try {
    await work();
  } catch (err) {
    if (!(err instanceof GoogleError || err instanceof DatabaseError)) throw err;
    console.error(err);
    return { error: err.message };
  } finally {
    revalidatePath(`/panel/${slug}`);
  }
  return {};
}

async function business(slug: string) {
  const found = await getStore().getBusinessBySlug(slug);
  if (!found) throw new GoogleError("Este negocio ya no existe.");
  return found;
}

/** Asocia el negocio del panel con su perfil en Google y trae sus reseñas. */
export async function linkLocation(slug: string, _prev: GoogleState, formData: FormData): Promise<GoogleState> {
  await requirePanel();
  return run(slug, async () => {
    const [connectionId, name] = String(formData.get("location") ?? "").split("|");
    const store = getStore();
    const connection = (await store.listGoogleConnections()).find((c) => c.id === connectionId);
    if (!connection) throw new GoogleError("Elige un negocio de la lista.");
    // Se vuelve a consultar en Google: no se confía en lo que envíe el formulario.
    const location = (await listLocations(await accessToken(connection.refreshTokenEncrypted))).find((l) => l.name === name);
    if (!location) throw new GoogleError("La cuenta conectada no administra ese negocio.");
    const current = await business(slug);
    await store.linkGoogleLocation(current.id, {
      connectionId: connection.id,
      location: location.name,
      placeId: location.placeId ?? current.googlePlaceId,
    });
    await syncReviews(await business(slug));
  });
}

export async function refreshReviews(slug: string): Promise<GoogleState> {
  await requirePanel();
  return run(slug, async () => syncReviews(await business(slug)));
}
