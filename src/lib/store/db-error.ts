import "server-only";

/** Error de base de datos con un mensaje que el dueño del panel puede entender y resolver. */
export class DatabaseError extends Error {
  constructor(cause: { code?: string; message?: string }) {
    super(describe(cause), { cause });
    this.name = "DatabaseError";
  }
}

function describe({ code, message = "" }: { code?: string; message?: string }): string {
  if (code === "PGRST205" || code === "PGRST204" || code === "42P01" || code === "42703") {
    return "La base de datos está conectada, pero faltan las tablas. Ejecuta los archivos de supabase/migrations, en orden, en el SQL Editor de Supabase.";
  }
  if (code === "42501") {
    return "La base de datos está conectada, pero la app no tiene permiso sobre las tablas. Vuelve a ejecutar los archivos de supabase/migrations y revisa que la clave sea la secreta, no la pública.";
  }
  if (/api key|jwt/i.test(message)) {
    return "Supabase rechazó la clave. Revisa la variable SUPABASE_SECRET_KEY en Vercel y vuelve a publicar.";
  }
  return "No se pudo conectar con la base de datos. Revisa en Supabase que el proyecto esté activo y no en pausa.";
}
