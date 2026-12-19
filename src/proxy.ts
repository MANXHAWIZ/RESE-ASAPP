import { NextResponse, type NextRequest } from "next/server";
import { checkPanelAuth } from "@/lib/auth";

export function proxy(request: NextRequest) {
  const result = checkPanelAuth(request.headers.get("authorization"));
  if (result === "ok") return NextResponse.next();
  if (result === "not-configured") {
    return new NextResponse("Panel deshabilitado: configura la variable PANEL_PASSWORD.", { status: 503 });
  }
  return new NextResponse("Se requiere contraseña.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Panel", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/panel", "/panel/:path*"],
};
