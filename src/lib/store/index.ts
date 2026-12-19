import "server-only";
import type { Business, BusinessStats, EventType, Feedback } from "../types";
import { memoryStore } from "./memory";
import { createSupabaseStore } from "./supabase";

export type NewBusiness = { name: string; slug: string; googlePlaceId: string | null; city: string | null };
export type NewFeedback = Omit<Feedback, "id" | "createdAt">;

export interface Store {
  listBusinesses(): Promise<Business[]>;
  getBusinessBySlug(slug: string): Promise<Business | null>;
  createBusiness(input: NewBusiness): Promise<Business>;
  addFeedback(input: NewFeedback): Promise<void>;
  listFeedback(businessId: string): Promise<Feedback[]>;
  recordEvent(businessId: string, type: EventType, employee: string | null): Promise<void>;
  getStats(businessId: string): Promise<BusinessStats>;
}

/** true si hay base de datos Supabase configurada; si no, la app corre en modo demo (memoria). */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let cached: Store | null = null;

export function getStore(): Store {
  if (cached) return cached;
  cached = isDatabaseConfigured()
    ? createSupabaseStore(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    : memoryStore;
  return cached;
}
