import { z } from "zod";

// Asientos como etiquetas: "A1", "B12"... (fila + número)
const etiqueta = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][0-9]{1,2}$/, "Asiento no válido. Usa el formato A1, B12...");

export const reservaBody = z.object({
  asientos: z
    .array(etiqueta, { message: "Indica los asientos a reservar" })
    .min(1, "Elige al menos un asiento")
    .max(10, "Máximo 10 asientos por reserva"),
});
