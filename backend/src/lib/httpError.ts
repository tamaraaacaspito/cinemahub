/** Define errores de dominio con estado HTTP y detalles que el middleware global serializa. */
// Error con código HTTP. El errorHandler lo convierte en una respuesta JSON.
export class HttpError extends Error {
  status: number;
  detalles?: unknown;

  constructor(status: number, mensaje: string, detalles?: unknown) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
  }
}
