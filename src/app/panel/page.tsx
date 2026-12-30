import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getStore, isDatabaseConfigured } from "@/lib/store";
import { DatabaseError } from "@/lib/store/db-error";
import type { Business } from "@/lib/types";
import { NewBusinessForm } from "./new-business-form";
import { Notifications } from "./notifications";

export const metadata = { title: "Panel · Reseñas App" };

async function BusinessList() {
  await connection(); // siempre datos frescos, nunca prerenderizados
  let businesses: Business[];
  try {
    businesses = await getStore().listBusinesses();
  } catch (err) {
    if (!(err instanceof DatabaseError)) throw err;
    console.error(err);
    return <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{err.message}</p>;
  }
  if (businesses.length === 0) return <p className="text-sobre-suave">Aún no hay negocios.</p>;
  return (
    <ul className="divide-y divide-borde/60 rounded-3xl bg-tarjeta">
      {businesses.map((b) => (
        <li key={b.id}>
          <Link href={`/panel/${b.slug}`} className="flex items-center justify-between px-5 py-4 first:rounded-t-3xl last:rounded-b-3xl hover:bg-relleno">
            <span>
              <span className="text-lg font-semibold text-tinta">{b.name}</span>
              {b.city && <span className="ml-2 text-sm text-tinta-suave">{b.city}</span>}
            </span>
            <span className="shrink-0 rounded-full bg-relleno px-4 py-2 text-sm font-semibold text-enlace">Ver QR →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function FreshNotifications() {
  await connection();
  return <Notifications />;
}

export default function PanelPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <h1 className="font-titulo text-4xl font-bold tracking-tight text-sobre">Panel</h1>
      {!isDatabaseConfigured() && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
          Modo demo: los datos se guardan en memoria y se borran al reiniciar. Conecta Supabase para guardarlos de verdad.
        </p>
      )}
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-sobre">Tus negocios</h2>
        <Suspense fallback={<div className="h-24 animate-pulse rounded-3xl bg-sobre/10" />}>
          <BusinessList />
        </Suspense>
      </section>
      <div className="mt-8">
        <Suspense fallback={<div className="h-32 animate-pulse rounded-3xl bg-sobre/10" />}>
          <FreshNotifications />
        </Suspense>
      </div>
      <section className="mt-10 rounded-3xl bg-tarjeta p-6">
        <h2 className="mb-4 text-lg font-semibold text-tinta">Agregar negocio</h2>
        <NewBusinessForm />
      </section>
    </main>
  );
}
