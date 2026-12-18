"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getStore } from "@/lib/store";
import { requirePanel } from "@/lib/panel";
import { slugify } from "@/lib/slug";

export type CreateState = { error?: string };

export async function createBusiness(_prev: CreateState, formData: FormData): Promise<CreateState> {
  await requirePanel();
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const placeId = String(formData.get("placeId") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || name);

  if (!name || name.length > 120) return { error: "Escribe el nombre del negocio (máximo 120 caracteres)." };
  if (!slug) return { error: "El enlace no es válido." };
  if (placeId && !/^[A-Za-z0-9_-]{10,200}$/.test(placeId)) return { error: "El Place ID de Google no parece válido." };

  try {
    await getStore().createBusiness({ name, slug, city: city || null, googlePlaceId: placeId || null });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "No se pudo crear el negocio." };
  }
  revalidatePath("/panel");
  redirect(`/panel/${slug}`);
}
