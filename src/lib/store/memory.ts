import type { Business, BusinessStats, EventType, Feedback, GoogleConnection, GoogleReview, PushKeys, PushTarget } from "../types";
import type { NewBusiness, NewFeedback, Store } from "./index";

/**
 * Modo demo: datos en memoria del servidor. Se borran al reiniciar.
 * Sirve para probar la app sin configurar base de datos.
 */
type Event = { businessId: string; type: EventType; employee: string | null; at: string };
type State = {
  businesses: Business[];
  feedback: Feedback[];
  events: Event[];
  connections: GoogleConnection[];
  reviews: Map<string, GoogleReview[]>;
  pushKeys: PushKeys | null;
  pushTargets: PushTarget[];
};

const NO_GOOGLE = { googleConnectionId: null, googleLocation: null, googleRating: null, googleReviewCount: null, googleSyncedAt: null };

const g = globalThis as unknown as { __resenasDemo?: State };

function state(): State {
  if (!g.__resenasDemo) {
    const now = new Date().toISOString();
    g.__resenasDemo = {
      businesses: [
        { id: "demo-1", slug: "cafe-la-esquina", name: "Café La Esquina", googlePlaceId: null, city: "Medellín", createdAt: now, ...NO_GOOGLE },
        { id: "demo-2", slug: "restaurante-el-fogon", name: "Restaurante El Fogón", googlePlaceId: null, city: "Bogotá", createdAt: now, ...NO_GOOGLE },
      ],
      feedback: [],
      events: [],
      connections: [],
      reviews: new Map(),
      pushKeys: null,
      pushTargets: [],
    };
  }
  return g.__resenasDemo;
}

export const memoryStore: Store = {
  async listBusinesses() {
    return [...state().businesses].sort((a, b) => a.name.localeCompare(b.name, "es"));
  },
  async getBusinessBySlug(slug) {
    return state().businesses.find((b) => b.slug === slug) ?? null;
  },
  async createBusiness(input: NewBusiness) {
    const s = state();
    if (s.businesses.some((b) => b.slug === input.slug)) {
      throw new Error("Ya existe un negocio con ese enlace.");
    }
    const business: Business = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...NO_GOOGLE, ...input };
    s.businesses.push(business);
    return business;
  },
  async addFeedback(input: NewFeedback) {
    state().feedback.unshift({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...input });
  },
  async listFeedback(businessId) {
    return state().feedback.filter((f) => f.businessId === businessId);
  },
  async recordEvent(businessId, type, employee) {
    state().events.push({ businessId, type, employee, at: new Date().toISOString() });
  },
  async getStats(businessId): Promise<BusinessStats> {
    const events = state().events.filter((e) => e.businessId === businessId);
    return {
      visits: events.filter((e) => e.type === "visit").length,
      googleClicks: events.filter((e) => e.type === "google_click").length,
      feedback: state().feedback.filter((f) => f.businessId === businessId).length,
    };
  },
  async listGoogleConnections() {
    return state().connections;
  },
  async saveGoogleConnection(input) {
    const existing = state().connections.find((c) => c.email === input.email);
    if (existing) Object.assign(existing, input);
    else state().connections.push({ id: crypto.randomUUID(), ...input });
  },
  async linkGoogleLocation(businessId, link) {
    const s = state();
    s.reviews.delete(businessId);
    s.businesses = s.businesses.map((b) =>
      b.id === businessId
        ? { ...b, ...NO_GOOGLE, googleConnectionId: link.connectionId, googleLocation: link.location, googlePlaceId: link.placeId }
        : b,
    );
  },
  async saveGoogleReviews(businessId, { reviews, complete, rating, count }) {
    const s = state();
    const ids = new Set(reviews.map((r) => r.reviewId));
    const kept = complete ? [] : (s.reviews.get(businessId) ?? []).filter((r) => !ids.has(r.reviewId));
    s.reviews.set(businessId, [...reviews, ...kept]);
    s.businesses = s.businesses.map((b) =>
      b.id === businessId ? { ...b, googleRating: rating, googleReviewCount: count, googleSyncedAt: new Date().toISOString() } : b,
    );
  },
  async listGoogleReviews(businessId, limit) {
    return [...(state().reviews.get(businessId) ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  },
  async getPushKeys(create) {
    return (state().pushKeys ??= create());
  },
  async listPushTargets() {
    return state().pushTargets;
  },
  async savePushTarget(target) {
    const s = state();
    s.pushTargets = [...s.pushTargets.filter((t) => t.endpoint !== target.endpoint), target];
  },
  async deletePushTarget(endpoint) {
    const s = state();
    s.pushTargets = s.pushTargets.filter((t) => t.endpoint !== endpoint);
  },
};
