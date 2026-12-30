"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, safePanelPath, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/auth";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const session = createSession(String(formData.get("password") ?? ""));
  if (!session) {
    await new Promise((resolve) => setTimeout(resolve, 700)); // frena intentos en serie
    return { error: "La contraseña no es correcta." };
  }
  (await cookies()).set(SESSION_COOKIE, session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  redirect(safePanelPath(formData.get("a")));
}
