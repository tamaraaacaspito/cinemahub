/** Esquemas Zod del modulo de seleccion temporal de asientos y administracion de reservas; definen las entradas aceptadas por la API. */
import { z } from "zod";

// Asientos como etiquetas: "A1", "B12"... (fila + número)
const etiqueta = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][0-9]{1,2}$/, "Asiento no válido. Usa el formato A1, B12...");

/** Valida los campos y restricciones de export const reservaBody = z.object antes de ejecutar la operacion. */
export const reservaBody = z.object({
  asientos: z
    .array(etiqueta, { message: "Indica los asientos a reservar" })
    .min(1, "Elige al menos un asiento")
    .max(10, "Máximo 10 asientos por reserva"),
});
