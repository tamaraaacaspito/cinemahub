/** Esquemas Zod del modulo de creacion y seguimiento de ventas, pagos, entradas y comprobantes; definen las entradas aceptadas por la API. */
import { z } from "zod";

const idPositivo = z.coerce.number().int().positive();

/** Valida los campos y restricciones de export const crearVentaBody = z.object antes de ejecutar la operacion. */
export const crearVentaBody = z.object({
  funcionId: idPositivo,
  productos: z
    .array(z.object({ productoId: idPositivo, cantidad: z.coerce.number().int().min(1).max(20) }))
    .max(20, "Demasiados productos distintos")
    .default([]),
  promocionId: idPositivo.optional(),
  // Solo los usan TAQUILLERO/ADMIN para ventas presenciales; el CLIENTE queda identificado por su cuenta
  clienteNombre: z.string().trim().min(1).max(100).optional(),
  clienteDoc: z.string().trim().min(1).max(20).optional(),
});

// Pago simulado (plan: POST /ventas/:id/pago {metodo, resultado})
/** Valida los campos y restricciones de export const pagoBody = z.object antes de ejecutar la operacion. */
export const pagoBody = z.object({
  metodo: z.enum(["EFECTIVO", "TARJETA", "YAPE"], { message: "Método de pago no válido" }),
  resultado: z.enum(["APROBADO", "RECHAZADO"], { message: "El resultado debe ser APROBADO o RECHAZADO" }),
});

/** Valida los campos y restricciones de export const ventasQuery = z.object antes de ejecutar la operacion. */
export const ventasQuery = z.object({
  estado: z.enum(["PENDIENTE", "CONFIRMADA", "RECHAZADA"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type CrearVentaBody = z.infer<typeof crearVentaBody>;
export type PagoBody = z.infer<typeof pagoBody>;
export type VentasQuery = z.infer<typeof ventasQuery>;
