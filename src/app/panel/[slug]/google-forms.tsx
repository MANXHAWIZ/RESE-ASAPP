"use client";

import { useActionState } from "react";
import { linkLocation, refreshReviews, type GoogleState } from "../google/actions";

const button = "rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60";

export type LocationOption = { value: string; label: string };

export function LinkLocationForm({ slug, options }: { slug: string; options: LocationOption[] }) {
  const [state, action, pending] = useActionState<GoogleState, FormData>(linkLocation.bind(null, slug), {});
  return (
    <form action={action} className="mt-4 grid gap-3">
      <label className="grid gap-1 text-sm text-zinc-700">
        ¿Cuál es este negocio en Google?
        <select name="location" required defaultValue="" className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-zinc-900">
          <option value="" disabled>Elige un negocio</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </label>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className={`${button} justify-self-start`}>
        {pending ? "Trayendo reseñas…" : "Vincular y traer reseñas"}
      </button>
    </form>
  );
}

export function RefreshForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<GoogleState>(() => refreshReviews(slug), {});
  return (
    <form action={action}>
      <button disabled={pending} className={button}>{pending ? "Actualizando…" : "Actualizar reseñas"}</button>
      {state.error && <p role="alert" className="mt-2 text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
