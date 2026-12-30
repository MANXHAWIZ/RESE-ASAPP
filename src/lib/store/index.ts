import "server-only";
import type { Business, BusinessStats, EventType, Feedback, GoogleConnection, GoogleReview, PushKeys, PushTarget } from "../types";
import { memoryStore } from "./memory";
import { createSupabaseStore } from "./supabase";

export type NewBusiness = { name: string; slug: string; googlePlaceId: string | null; city: string | null };
export type NewFeedback = Omit<Feedback, "id" | "createdAt">;
export type GoogleLink = { connectionId: string; location: string; placeId: string | null };
/** `complete`: la lista trae todas las reseñas, así que las que falten fueron borradas en Google. */
export type GoogleSnapshot = { reviews: GoogleReview[]; complete: boolean; rating: number | null; count: number };

export interface Store {
  listBusinesses(): Promise<Business[]>;
  getBusinessBySlug(slug: string): Promise<Business | null>;
  createBusiness(input: NewBusiness): Promise<Business>;
  addFeedback(input: NewFeedback): Promise<void>;
  listFeedback(businessId: string): Promise<Feedback[]>;
  recordEvent(businessId: string, type: EventType, employee: string | null): Promise<void>;
  getStats(businessId: string): Promise<BusinessStats>;
  listGoogleConnections(): Promise<GoogleConnection[]>;
  /** Guarda la cuenta o, si ya existía, renueva su permiso. */
  saveGoogleConnection(input: Omit<GoogleConnection, "id">): Promise<void>;
  /** Asocia el negocio con su perfil de Google y borra las reseñas del perfil anterior. */
  linkGoogleLocation(businessId: string, link: GoogleLink): Promise<void>;
  saveGoogleReviews(businessId: string, snapshot: GoogleSnapshot): Promise<void>;
  listGoogleReviews(businessId: string, limit: number): Promise<GoogleReview[]>;
  /** Llaves de envío de avisos; si no existen, guarda las que devuelva `create`. */
  getPushKeys(create: () => PushKeys): Promise<PushKeys>;
  listPushTargets(): Promise<PushTarget[]>;
  savePushTarget(target: PushTarget): Promise<void>;
  deletePushTarget(endpoint: string): Promise<void>;
}

/** Clave de servidor de Supabase: la nueva (sb_secret_…, la que pone la integración de Vercel) o la antigua service_role. */
function supabaseKey(): string | undefined {
  return process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
}

/** true si hay base de datos Supabase configurada; si no, la app corre en modo demo (memoria). */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && supabaseKey());
}

let cached: Store | null = null;

export function getStore(): Store {
  if (cached) return cached;
  cached = isDatabaseConfigured()
    ? createSupabaseStore(process.env.SUPABASE_URL!, supabaseKey()!)
    : memoryStore;
  return cached;
}
