"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-6 grid gap-3">
      <input type="hidden" name="a" value={next} />
      {/* Para que el celular ofrezca guardar la contraseña. */}
      <input type="text" name="username" autoComplete="username" value="panel" readOnly hidden />
      <label className="grid gap-1 text-sm text-sobre">
        Contraseña del panel
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-borde bg-tarjeta p-3 text-base text-tinta focus:outline-none focus-visible:ring-4 focus-visible:ring-acento"
        />
      </label>
      {state.error && <p role="alert" className="rounded-xl bg-tarjeta p-3 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="rounded-xl bg-acento px-5 py-3 font-semibold text-acento-tinta hover:opacity-90 disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
