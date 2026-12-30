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
  if (businesses.length === 0) return <p className="text-zinc-500">Aún no hay negocios.</p>;
  return (
    <ul className="divide-y divide-zinc-100 rounded-2xl bg-white ring-1 ring-black/5">
      {businesses.map((b) => (
        <li key={b.id}>
          <Link href={`/panel/${b.slug}`} className="flex items-center justify-between px-5 py-4 hover:bg-zinc-50">
            <span>
              <span className="font-medium text-zinc-900">{b.name}</span>
              {b.city && <span className="ml-2 text-sm text-zinc-500">{b.city}</span>}
            </span>
            <span className="text-sm text-emerald-700">Ver QR →</span>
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
      <h1 className="text-3xl font-bold text-zinc-900">Panel</h1>
      {!isDatabaseConfigured() && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
          Modo demo: los datos se guardan en memoria y se borran al reiniciar. Conecta Supabase para guardarlos de verdad.
        </p>
      )}
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-zinc-800">Tus negocios</h2>
        <Suspense fallback={<div className="h-24 animate-pulse rounded-2xl bg-white" />}>
          <BusinessList />
        </Suspense>
      </section>
      <div className="mt-8">
        <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-white" />}>
          <FreshNotifications />
        </Suspense>
      </div>
      <section className="mt-10 rounded-2xl bg-white p-6 ring-1 ring-black/5">
        <h2 className="mb-4 text-lg font-semibold text-zinc-800">Agregar negocio</h2>
        <NewBusinessForm />
      </section>
    </main>
  );
}
