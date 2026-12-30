import type { Metadata } from "next";
import { Suspense } from "react";
import { safePanelPath } from "@/lib/auth";
import { installable } from "@/lib/pwa";
import { Simbolo } from "@/app/simbolo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { ...installable, title: "Entrar · Reseñas App", robots: { index: false } };

async function Login({ searchParams }: PageProps<"/entrar">) {
  return <LoginForm next={safePanelPath((await searchParams).a)} />;
}

export default function LoginPage(props: PageProps<"/entrar">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Simbolo className="size-16" />
      <p className="mt-5 font-semibold text-sobre-suave">Reseñas App</p>
      <h1 className="mt-1 font-titulo text-4xl font-bold tracking-tight">Entra a tu panel</h1>
      <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-3xl bg-sobre/10" />}>
        <Login {...props} />
      </Suspense>
    </main>
  );
}
