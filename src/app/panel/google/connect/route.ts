import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { requirePanel } from "@/lib/panel";
import { CALLBACK_PATH, consentUrl, isGoogleConfigured, STATE_COOKIE } from "@/lib/google-business/oauth";
import { slugify } from "@/lib/slug";
import { appBaseUrl } from "@/lib/url";

/** Lleva al dueño a Google para que autorice leer sus reseñas. */
export async function GET(request: NextRequest) {
  await requirePanel();
  const base = await appBaseUrl();
  const slug = slugify(request.nextUrl.searchParams.get("negocio") ?? "");
  if (!isGoogleConfigured()) return NextResponse.redirect(`${base}/panel/${slug}`);
  const state = randomBytes(24).toString("base64url");
  (await cookies()).set(STATE_COOKIE, `${state}.${slug}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: base.startsWith("https"),
    path: "/panel/google",
    maxAge: 600,
  });
  return NextResponse.redirect(consentUrl(base + CALLBACK_PATH, state));
}
