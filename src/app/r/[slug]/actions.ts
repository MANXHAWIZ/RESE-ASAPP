"use server";

import { after } from "next/server";
import { notifyAll } from "@/lib/push/send";
import { getStore } from "@/lib/store";
import { cleanEmployee } from "@/lib/slug";
import { appBaseUrl } from "@/lib/url";

export type FeedbackState = { status: "idle" | "ok" | "error"; message?: string };

/** Comentario privado opcional. Nunca reemplaza ni oculta el botón de Google. */
export async function sendFeedback(_prev: FeedbackState, formData: FormData): Promise<FeedbackState> {
  // Campo trampa para bots: un humano no lo ve ni lo llena.
  if (formData.get("website")) return { status: "ok" };

  const slug = String(formData.get("slug") ?? "");
  const message = String(formData.get("message") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();
  const ratingRaw = Number(formData.get("rating"));
  const rating = Number.isInteger(ratingRaw) && ratingRaw >= 1 && ratingRaw <= 5 ? ratingRaw : null;

  if (!message) return { status: "error", message: "Escribe tu comentario." };
  if (message.length > 2000) return { status: "error", message: "El comentario es muy largo (máximo 2000 caracteres)." };
  if (contact.length > 200) return { status: "error", message: "El dato de contacto es muy largo." };

  const store = getStore();
  const business = await store.getBusinessBySlug(slug);
  if (!business) return { status: "error", message: "Negocio no encontrado." };

  const employee = cleanEmployee(String(formData.get("e") ?? ""));
  await store.addFeedback({ businessId: business.id, rating, message, contact: contact || null, employee });
  await store.recordEvent(business.id, "feedback", employee);

  // Después de responderle al cliente, para que no espere por el envío del aviso.
  const appUrl = await appBaseUrl();
  const stars = rating ? `${"★".repeat(rating)}${"☆".repeat(5 - rating)} ` : "";
  const preview = message.length > 160 ? `${message.slice(0, 160)}…` : message;
  after(() => notifyAll({ title: `Nuevo mensaje en ${business.name}`, body: stars + preview, url: `/panel/${business.slug}` }, appUrl));
  return { status: "ok" };
}
