/** Esquemas Zod del modulo de programacion y consulta de funciones; definen las entradas aceptadas por la API. */
import { z } from "zod";

// Hora de inicio con zona horaria explícita, p. ej. "2026-12-10T19:00:00-05:00"
// (obligatoria para que el servidor no interprete la hora según su propia zona)
const horaInicio = z
  .string({ message: "La hora de inicio es obligatoria" })
  .datetime({ offset: true, message: "Usa formato ISO con zona, p. ej. 2026-12-10T19:00:00-05:00" })
  .transform((s) => new Date(s));

const precio = z.coerce
  .number({ message: "El precio debe ser un número" })
  .positive("El precio debe ser mayor que 0")
  .max(1000)
  .transform((n) => Math.round(n * 100) / 100);

/** Valida los campos y restricciones de export const crearFuncionBody = z.object antes de ejecutar la operacion. */
export const crearFuncionBody = z.object({
  peliculaId: z.coerce.number().int().positive(),
  salaId: z.coerce.number().int().positive(),
  horaInicio,
  precio,
});

// La sala no se puede cambiar: los asientos de la función dependen de ella
export const actualizarFuncionBody = z
  .object({
    peliculaId: z.coerce.number().int().positive().optional(),
    horaInicio: horaInicio.optional(),
    precio: precio.optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "Envía al menos un campo para actualizar" });

/** Valida los campos y restricciones de export const reprogramarBody = z.object antes de ejecutar la operacion. */
export const reprogramarBody = z.object({ horaInicio });

/** Valida los campos y restricciones de export const funcionesQuery = z.object antes de ejecutar la operacion. */
export const funcionesQuery = z.object({
  fecha: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato AAAA-MM-DD")
    .optional(),
  peliculaId: z.coerce.number().int().positive().optional(),
  // Solo para ADMIN:
  salaId: z.coerce.number().int().positive().optional(),
  estado: z.enum(["PROGRAMADA", "CANCELADA", "REPROGRAMADA", "FINALIZADA"]).optional(),
});

export type CrearFuncionBody = z.infer<typeof crearFuncionBody>;
export type ActualizarFuncionBody = z.infer<typeof actualizarFuncionBody>;
export type FuncionesQuery = z.infer<typeof funcionesQuery>;
