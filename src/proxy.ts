import { NextResponse, type NextRequest } from "next/server";
import { checkPanelAuth, SESSION_COOKIE } from "@/lib/auth";

export function proxy(request: NextRequest) {
  const result = checkPanelAuth(request.cookies.get(SESSION_COOKIE)?.value);
  if (result === "ok") return NextResponse.next();
  if (result === "not-configured") {
    return new NextResponse("Panel deshabilitado: configura la variable PANEL_PASSWORD.", { status: 503 });
  }
  const login = request.nextUrl.clone();
  login.pathname = "/entrar";
  login.search = "";
  login.searchParams.set("a", request.nextUrl.pathname);
  return NextResponse.redirect(login, 303);
}

export const config = {
  matcher: ["/panel", "/panel/:path*"],
};
