"use client";

import { useActionState, useEffect, useState } from "react";
import { sendFeedback, type FeedbackState } from "./actions";

type Props = {
  slug: string;
  businessName: string;
  googleUrl: string;
  employee: string | null;
};

function track(slug: string, type: "visit" | "google_click", employee: string | null) {
  const body = JSON.stringify({ slug, type, e: employee });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
  } else {
    fetch("/api/events", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

const LABELS = ["", "Muy mala", "Mala", "Regular", "Buena", "Excelente"];

export function ReviewCard({ slug, businessName, googleUrl, employee }: Props) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [state, formAction, pending] = useActionState<FeedbackState, FormData>(sendFeedback, { status: "idle" });

  useEffect(() => {
    const key = `visit:${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    track(slug, "visit", employee);
  }, [slug, employee]);

  const shown = hover || rating;

  return (
    <div className="w-full max-w-md">
      <p className="text-center font-medium text-sobre-suave">Tu opinión cuenta</p>
      <h1 className="mt-2 text-balance text-center font-titulo text-5xl font-bold leading-[1.02] tracking-tight">{businessName}</h1>

      <p className="mt-10 text-center text-xl">¿Cómo fue tu experiencia?</p>
      <div className="mt-4 flex justify-between" role="radiogroup" aria-label="Calificación" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            className="flex-1 rounded-xl p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-acento motion-reduce:transition-none"
          >
            <Star on={n <= shown} />
          </button>
        ))}
      </div>
      <p className="mt-2 h-7 text-center text-lg font-semibold">{LABELS[shown]}</p>

      {rating > 0 && (
        <p className="mt-2 text-balance text-center text-sobre-suave">
          ¡Gracias! Cuéntale a otros cómo te fue: tu reseña en Google nos ayuda muchísimo.
        </p>
      )}

      {/* Siempre visible, sin importar la calificación (política de Google: no filtrar reseñas). */}
      <a
        href={googleUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(slug, "google_click", employee)}
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-acento px-5 py-5 text-lg font-bold text-acento-tinta hover:opacity-90 focus:outline-none focus-visible:ring-4 focus-visible:ring-sobre"
      >
        <GoogleG /> Dejar reseña en Google
      </a>

      <div className="mt-5">
        {state.status === "ok" ? (
          <p className="rounded-2xl bg-tarjeta p-4 text-center text-tinta">Recibimos tu mensaje. ¡Gracias por ayudarnos a mejorar!</p>
        ) : !showForm ? (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="w-full py-3 text-center text-sobre underline underline-offset-4"
          >
            ¿Quieres contarnos algo en privado?
          </button>
        ) : (
          <form action={formAction} className="space-y-3 rounded-3xl bg-tarjeta p-5 text-tinta">
            <p className="text-sm text-tinta-suave">
              Este mensaje solo lo ve el negocio. Puedes dejar también tu reseña pública en Google cuando quieras.
            </p>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="e" value={employee ?? ""} />
            <input type="hidden" name="rating" value={rating || ""} />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <textarea
              name="message"
              required
              maxLength={2000}
              rows={4}
              placeholder="¿Qué podemos mejorar?"
              className="w-full rounded-xl border border-borde bg-white p-3 text-tinta focus:border-marca focus:outline-none"
            />
            <input
              type="text"
              name="contact"
              maxLength={200}
              placeholder="Tu WhatsApp o correo (opcional)"
              className="w-full rounded-xl border border-borde bg-white p-3 text-tinta focus:border-marca focus:outline-none"
            />
            {state.status === "error" && <p className="text-sm text-red-600">{state.message}</p>}
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-marca px-4 py-3 font-semibold text-marca-tinta hover:opacity-90 disabled:opacity-60"
            >
              {pending ? "Enviando…" : "Enviar mensaje privado"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Star({ on }: { on: boolean }) {
  const paint = on ? "fill-acento stroke-acento" : "fill-sobre stroke-sobre opacity-25";
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={`mx-auto w-full max-w-16 ${paint}`} strokeWidth="14" strokeLinejoin="round">
      <path d="M50 14L61 36L85 39.5L67.5 56.5L72 81L50 69L28 81L32.5 56.5L15 39.5L39 36Z" />
    </svg>
  );
}

function GoogleG() {
  return (
    <svg aria-hidden width="22" height="22" viewBox="0 0 48 48" className="rounded-full bg-white p-0.5">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
