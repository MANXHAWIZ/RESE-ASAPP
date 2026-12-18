export type Business = {
  id: string;
  slug: string;
  name: string;
  /** Google Place ID del negocio (p. ej. ChIJ...). Sirve para abrir directo "Escribir reseña". */
  googlePlaceId: string | null;
  city: string | null;
  createdAt: string;
};

export type Feedback = {
  id: string;
  businessId: string;
  rating: number | null;
  message: string;
  contact: string | null;
  employee: string | null;
  createdAt: string;
};

export type EventType = "visit" | "google_click" | "feedback";

export type BusinessStats = {
  visits: number;
  googleClicks: number;
  feedback: number;
};
