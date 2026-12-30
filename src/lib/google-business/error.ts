import "server-only";

/** Error de Google con un mensaje que el dueño del panel puede entender y resolver. */
export class GoogleError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, { cause });
    this.name = "GoogleError";
  }
}

export const RECONNECT = "El permiso de Google venció o fue retirado. Vuelve a conectar la cuenta de Google.";
