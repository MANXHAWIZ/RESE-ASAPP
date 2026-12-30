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
      <label className="grid gap-1 text-sm text-zinc-700">
        Contraseña del panel
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-base text-zinc-900 focus:border-emerald-600 focus:outline-none"
        />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
