import { createClient } from "@supabase/supabase-js";
import type { Business, Feedback } from "../types";
import type { Store } from "./index";
import { DatabaseError } from "./db-error";

type BusinessRow = {
  id: string;
  slug: string;
  name: string;
  google_place_id: string | null;
  city: string | null;
  created_at: string;
};
type FeedbackRow = {
  id: string;
  business_id: string;
  rating: number | null;
  message: string;
  contact: string | null;
  employee: string | null;
  created_at: string;
};

const toBusiness = (r: BusinessRow): Business => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  googlePlaceId: r.google_place_id,
  city: r.city,
  createdAt: r.created_at,
});
const toFeedback = (r: FeedbackRow): Feedback => ({
  id: r.id,
  businessId: r.business_id,
  rating: r.rating,
  message: r.message,
  contact: r.contact,
  employee: r.employee,
  createdAt: r.created_at,
});

/** Base de datos real (Supabase / Postgres). Ver supabase/migrations. Solo se usa en el servidor. */
export function createSupabaseStore(url: string, secretKey: string): Store {
  const db = createClient(url, secretKey, { auth: { persistSession: false } });

  async function count(table: string, businessId: string, type?: string): Promise<number> {
    let q = db.from(table).select("*", { count: "exact", head: true }).eq("business_id", businessId);
    if (type) q = q.eq("type", type);
    const { count: n, error } = await q;
    if (error) throw new DatabaseError(error);
    return n ?? 0;
  }

  return {
    async listBusinesses() {
      const { data, error } = await db.from("businesses").select("*").order("name");
      if (error) throw new DatabaseError(error);
      return (data as BusinessRow[]).map(toBusiness);
    },
    async getBusinessBySlug(slug) {
      const { data, error } = await db.from("businesses").select("*").eq("slug", slug).maybeSingle();
      if (error) throw new DatabaseError(error);
      return data ? toBusiness(data as BusinessRow) : null;
    },
    async createBusiness(input) {
      const { data, error } = await db
        .from("businesses")
        .insert({ slug: input.slug, name: input.name, google_place_id: input.googlePlaceId, city: input.city })
        .select("*")
        .single();
      if (error) {
        if (error.code === "23505") throw new Error("Ya existe un negocio con ese enlace.");
        throw new DatabaseError(error);
      }
      return toBusiness(data as BusinessRow);
    },
    async addFeedback(input) {
      const { error } = await db.from("feedback").insert({
        business_id: input.businessId,
        rating: input.rating,
        message: input.message,
        contact: input.contact,
        employee: input.employee,
      });
      if (error) throw new DatabaseError(error);
    },
    async listFeedback(businessId) {
      const { data, error } = await db
        .from("feedback")
        .select("*")
        .eq("business_id", businessId)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw new DatabaseError(error);
      return (data as FeedbackRow[]).map(toFeedback);
    },
    async recordEvent(businessId, type, employee) {
      const { error } = await db.from("events").insert({ business_id: businessId, type, employee });
      if (error) throw new DatabaseError(error);
    },
    async getStats(businessId) {
      const [visits, googleClicks, feedback] = await Promise.all([
        count("events", businessId, "visit"),
        count("events", businessId, "google_click"),
        count("feedback", businessId),
      ]);
      return { visits, googleClicks, feedback };
    },
  };
}
