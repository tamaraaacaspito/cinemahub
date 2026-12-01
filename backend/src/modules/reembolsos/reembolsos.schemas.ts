/** Esquemas Zod del modulo de consulta y resolucion de solicitudes; definen las entradas aceptadas por la API. */
import { z } from "zod";

/** Valida los campos y restricciones de export const reembolsosQuery = z.object antes de ejecutar la operacion. */
export const reembolsosQuery = z.object({
  estado: z.enum(["SOLICITADO", "APROBADO", "RECHAZADO"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

/** Valida los campos y restricciones de export const resolverBody = z.object antes de ejecutar la operacion. */
export const resolverBody = z.object({
  estado: z.enum(["APROBADO", "RECHAZADO"], { message: "El estado debe ser APROBADO o RECHAZADO" }),
});
