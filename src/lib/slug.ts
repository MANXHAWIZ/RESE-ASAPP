/** Convierte "Café La Esquina" en "cafe-la-esquina". */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Nombre de empleado opcional que llega por ?e=nombre. */
export function cleanEmployee(input: string | null | undefined): string | null {
  if (!input) return null;
  const value = slugify(input).slice(0, 40);
  return value || null;
}
