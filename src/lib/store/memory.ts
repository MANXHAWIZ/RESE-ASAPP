import type { Business, BusinessStats, EventType, Feedback } from "../types";
import type { NewBusiness, NewFeedback, Store } from "./index";

/**
 * Modo demo: datos en memoria del servidor. Se borran al reiniciar.
 * Sirve para probar la app sin configurar base de datos.
 */
type Event = { businessId: string; type: EventType; employee: string | null; at: string };
type State = { businesses: Business[]; feedback: Feedback[]; events: Event[] };

const g = globalThis as unknown as { __resenasDemo?: State };

function state(): State {
  if (!g.__resenasDemo) {
    const now = new Date().toISOString();
    g.__resenasDemo = {
      businesses: [
        { id: "demo-1", slug: "cafe-la-esquina", name: "Café La Esquina", googlePlaceId: null, city: "Medellín", createdAt: now },
        { id: "demo-2", slug: "restaurante-el-fogon", name: "Restaurante El Fogón", googlePlaceId: null, city: "Bogotá", createdAt: now },
      ],
      feedback: [],
      events: [],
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
    const business: Business = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...input };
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
};
