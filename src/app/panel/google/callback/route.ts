import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { requirePanel } from "@/lib/panel";
import { GoogleError } from "@/lib/google-business/error";
import { CALLBACK_PATH, exchangeCode, STATE_COOKIE } from "@/lib/google-business/oauth";
import { getStore } from "@/lib/store";
import { DatabaseError } from "@/lib/store/db-error";
import { appBaseUrl } from "@/lib/url";

/** Google devuelve aquí al dueño después de autorizar. */
export async function GET(request: NextRequest) {
  await requirePanel();
  const base = await appBaseUrl();
  const jar = await cookies();
  const [state, slug = ""] = (jar.get(STATE_COOKIE)?.value ?? "").split(".");
  jar.delete({ name: STATE_COOKIE, path: "/panel/google" });

  const back = (error?: string) =>
    NextResponse.redirect(`${base}/panel/${slug}${error ? `?google=${encodeURIComponent(error)}` : ""}`);

  const q = request.nextUrl.searchParams;
  if (!state || q.get("state") !== state) return back("vencido");
  const code = q.get("code");
  if (!code) return back("cancelado");
  try {
    await getStore().saveGoogleConnection(await exchangeCode(code, base + CALLBACK_PATH));
  } catch (err) {
    if (!(err instanceof GoogleError || err instanceof DatabaseError)) throw err;
    console.error(err);
    return back("error");
  }
  return back();
}
