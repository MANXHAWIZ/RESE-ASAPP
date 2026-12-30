/** Identidad visual: aquí se cambia el tema de toda la app. Los colores están en globals.css. */
export const TEMA: "cobalto" | "selva" | "coral" = "cobalto";

/** Color de la barra del navegador y del celular: el mismo --fondo del tema. */
export const COLOR_FONDO = { cobalto: "#1b34f2", selva: "#0d3b2c", coral: "#ff5f42" }[TEMA];
