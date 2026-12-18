import QRCode from "qrcode";
import type { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { cleanEmployee } from "@/lib/slug";
import { appBaseUrl, reviewPath } from "@/lib/url";

/**
 * QR del negocio. Apunta a nuestra URL (/r/slug), no directo a Google,
 * para medir escaneos y poder cambiar el destino sin reimprimir.
 *   /api/qr/cafe-la-esquina?format=png|svg&e=juan&download=1
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/qr/[slug]">) {
  const { slug } = await ctx.params;
  const business = await getStore().getBusinessBySlug(slug);
  if (!business) return new Response("Negocio no encontrado", { status: 404 });

  const search = request.nextUrl.searchParams;
  const format = search.get("format") === "svg" ? "svg" : "png";
  const employee = cleanEmployee(search.get("e"));
  const url = (await appBaseUrl()) + reviewPath(business.slug, employee);
  const filename = `qr-${business.slug}${employee ? `-${employee}` : ""}.${format}`;
  const disposition = search.get("download") ? `attachment; filename="${filename}"` : "inline";
  const options = { errorCorrectionLevel: "M" as const, margin: 2, width: 1024 };

  if (format === "svg") {
    const svg = await QRCode.toString(url, { ...options, type: "svg" });
    return new Response(svg, {
      headers: { "Content-Type": "image/svg+xml", "Content-Disposition": disposition },
    });
  }
  const png = await QRCode.toBuffer(url, { ...options, type: "png" });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Content-Disposition": disposition },
  });
}
