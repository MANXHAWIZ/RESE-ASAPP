export type Business = {
  id: string;
  slug: string;
  name: string;
  /** Google Place ID del negocio (p. ej. ChIJ...). Sirve para abrir directo "Escribir reseña". */
  googlePlaceId: string | null;
  city: string | null;
  createdAt: string;
  /** Cuenta de Google conectada y perfil (locations/123) de donde se traen las reseñas. */
  googleConnectionId: string | null;
  googleLocation: string | null;
  googleRating: number | null;
  googleReviewCount: number | null;
  googleSyncedAt: string | null;
};

export type GoogleConnection = { id: string; email: string; refreshTokenEncrypted: string };

export type GoogleReview = {
  reviewId: string;
  rating: number;
  comment: string | null;
  author: string | null;
  reply: string | null;
  createdAt: string;
  updatedAt: string;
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

/** Celular que activó los avisos (suscripción Web Push). */
export type PushTarget = { endpoint: string; p256dh: string; auth: string };
export type PushKeys = { publicKey: string; privateKey: string };

export type EventType = "visit" | "google_click" | "feedback";

export type BusinessStats = {
  visits: number;
  googleClicks: number;
  feedback: number;
};
