import { createClient } from "@supabase/supabase-js";
import type { Business, Feedback, GoogleReview, PushTarget } from "../types";
import type { Store } from "./index";
import { DatabaseError } from "./db-error";

type BusinessRow = {
  id: string;
  slug: string;
  name: string;
  google_place_id: string | null;
  city: string | null;
  created_at: string;
  // Opcionales: no existen hasta ejecutar la migración 0002.
  google_connection_id?: string | null;
  google_location?: string | null;
  google_rating?: number | null;
  google_review_count?: number | null;
  google_synced_at?: string | null;
};
type ConnectionRow = { id: string; email: string; refresh_token_encrypted: string };
type ReviewRow = {
  review_id: string;
  rating: number;
  comment: string | null;
  author: string | null;
  reply: string | null;
  created_at: string;
  updated_at: string;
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
  googleConnectionId: r.google_connection_id ?? null,
  googleLocation: r.google_location ?? null,
  googleRating: r.google_rating ?? null,
  googleReviewCount: r.google_review_count ?? null,
  googleSyncedAt: r.google_synced_at ?? null,
});
const toReview = (r: ReviewRow): GoogleReview => ({
  reviewId: r.review_id,
  rating: r.rating,
  comment: r.comment,
  author: r.author,
  reply: r.reply,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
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
    async listGoogleConnections() {
      const { data, error } = await db.from("google_connections").select("*").order("created_at");
      if (error) throw new DatabaseError(error);
      return (data as ConnectionRow[]).map((r) => ({ id: r.id, email: r.email, refreshTokenEncrypted: r.refresh_token_encrypted }));
    },
    async saveGoogleConnection(input) {
      const { error } = await db
        .from("google_connections")
        .upsert({ email: input.email, refresh_token_encrypted: input.refreshTokenEncrypted }, { onConflict: "email" });
      if (error) throw new DatabaseError(error);
    },
    async linkGoogleLocation(businessId, link) {
      const removed = await db.from("google_reviews").delete().eq("business_id", businessId);
      if (removed.error) throw new DatabaseError(removed.error);
      const { error } = await db
        .from("businesses")
        .update({
          google_connection_id: link.connectionId,
          google_location: link.location,
          google_place_id: link.placeId,
          google_rating: null,
          google_review_count: null,
          google_synced_at: null,
        })
        .eq("id", businessId);
      if (error) throw new DatabaseError(error);
    },
    async saveGoogleReviews(businessId, { reviews, complete, rating, count: total }) {
      const syncedAt = new Date().toISOString();
      for (let i = 0; i < reviews.length; i += 500) {
        const { error } = await db.from("google_reviews").upsert(
          reviews.slice(i, i + 500).map((r) => ({
            business_id: businessId,
            review_id: r.reviewId,
            rating: r.rating,
            comment: r.comment,
            author: r.author,
            reply: r.reply,
            created_at: r.createdAt,
            updated_at: r.updatedAt,
            synced_at: syncedAt,
          })),
        );
        if (error) throw new DatabaseError(error);
      }
      if (complete) {
        const { error } = await db.from("google_reviews").delete().eq("business_id", businessId).lt("synced_at", syncedAt);
        if (error) throw new DatabaseError(error);
      }
      const { error } = await db
        .from("businesses")
        .update({ google_rating: rating, google_review_count: total, google_synced_at: syncedAt })
        .eq("id", businessId);
      if (error) throw new DatabaseError(error);
    },
    async listGoogleReviews(businessId, limit) {
      const { data, error } = await db
        .from("google_reviews")
        .select("*")
        .eq("business_id", businessId)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw new DatabaseError(error);
      return (data as ReviewRow[]).map(toReview);
    },
    async getPushKeys(create) {
      const read = async () => {
        const { data, error } = await db.from("push_keys").select("public_key, private_key").maybeSingle();
        if (error) throw new DatabaseError(error);
        return data && { publicKey: data.public_key as string, privateKey: data.private_key as string };
      };
      const existing = await read();
      if (existing) return existing;
      const keys = create();
      // Si dos visitas las crean a la vez, gana la primera y ambas leen la misma.
      const { error } = await db
        .from("push_keys")
        .upsert({ id: true, public_key: keys.publicKey, private_key: keys.privateKey }, { onConflict: "id", ignoreDuplicates: true });
      if (error) throw new DatabaseError(error);
      return (await read()) ?? keys;
    },
    async listPushTargets() {
      const { data, error } = await db.from("push_subscriptions").select("endpoint, p256dh, auth");
      if (error) throw new DatabaseError(error);
      return data as PushTarget[];
    },
    async savePushTarget(target) {
      const { error } = await db.from("push_subscriptions").upsert(target, { onConflict: "endpoint" });
      if (error) throw new DatabaseError(error);
    },
    async deletePushTarget(endpoint) {
      const { error } = await db.from("push_subscriptions").delete().eq("endpoint", endpoint);
      if (error) throw new DatabaseError(error);
    },
  };
}
