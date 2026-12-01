/** Esquemas Zod del modulo de consulta y entrega de pedidos de dulceria; definen las entradas aceptadas por la API. */
import { z } from "zod";

/** Valida los campos y restricciones de export const pedidosQuery = z.object antes de ejecutar la operacion. */
export const pedidosQuery = z.object({
  estado: z.enum(["PENDIENTE", "ENTREGADO"]).default("PENDIENTE"),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

/** Valida los campos y restricciones de export const ventaIdParam = z.object antes de ejecutar la operacion. */
export const ventaIdParam = z.object({ ventaId: z.coerce.number().int().positive("El id no es válido") });
