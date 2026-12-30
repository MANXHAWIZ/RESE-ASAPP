import type { Metadata } from "next";

/** Solo el panel es instalable: a los clientes que escanean el QR no se les ofrece instalar nada. */
export const installable: Metadata = {
  manifest: "/panel.webmanifest",
  appleWebApp: { capable: true, title: "Reseñas" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-180.png" },
};
