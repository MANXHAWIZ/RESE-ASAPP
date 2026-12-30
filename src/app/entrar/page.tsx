import type { Metadata } from "next";
import { Suspense } from "react";
import { safePanelPath } from "@/lib/auth";
import { installable } from "@/lib/pwa";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { ...installable, title: "Entrar · Reseñas App", robots: { index: false } };

async function Login({ searchParams }: PageProps<"/entrar">) {
  return <LoginForm next={safePanelPath((await searchParams).a)} />;
}

export default function LoginPage(props: PageProps<"/entrar">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Reseñas App</p>
      <h1 className="mt-1 text-3xl font-bold text-zinc-900">Entra a tu panel</h1>
      <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-2xl bg-white" />}>
        <Login {...props} />
      </Suspense>
    </main>
  );
}
