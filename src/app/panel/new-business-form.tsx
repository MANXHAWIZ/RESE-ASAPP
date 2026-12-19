"use client";

import { useActionState } from "react";
import { createBusiness, type CreateState } from "./actions";

const input = "w-full rounded-xl border border-zinc-300 bg-white p-3 text-zinc-900 focus:border-emerald-600 focus:outline-none";

export function NewBusinessForm() {
  const [state, action, pending] = useActionState<CreateState, FormData>(createBusiness, {});
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm text-zinc-700">
        Nombre del negocio *
        <input name="name" required maxLength={120} placeholder="Panadería San José" className={input} />
      </label>
      <label className="grid gap-1 text-sm text-zinc-700">
        Ciudad
        <input name="city" maxLength={80} placeholder="Cali" className={input} />
      </label>
      <label className="grid gap-1 text-sm text-zinc-700">
        Enlace corto (opcional)
        <input name="slug" maxLength={60} placeholder="panaderia-san-jose" className={input} />
      </label>
      <label className="grid gap-1 text-sm text-zinc-700">
        Place ID de Google (opcional)
        <input name="placeId" maxLength={200} placeholder="ChIJ…" className={input} />
      </label>
      <p className="text-xs text-zinc-500 sm:col-span-2">
        Con el Place ID, el botón abre directo el formulario de reseña en Google. Se consulta en{" "}
        <a className="underline" href="https://developers.google.com/maps/documentation/places/web-service/place-id" target="_blank" rel="noreferrer">
          el buscador de Place ID de Google
        </a>
        . Sin él, el botón busca el negocio en Google Maps.
      </p>
      {state.error && <p className="text-sm text-red-600 sm:col-span-2">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
      >
        {pending ? "Creando…" : "Crear negocio y su QR"}
      </button>
    </form>
  );
}
