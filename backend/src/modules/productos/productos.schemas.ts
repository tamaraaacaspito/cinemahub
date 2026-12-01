/** Esquemas Zod del modulo de catalogo y administracion de productos; definen las entradas aceptadas por la API. */
import { z } from "zod";

const precio = z.coerce
  .number({ message: "El precio debe ser un número" })
  .positive("El precio debe ser mayor que 0")
  .max(1000)
  .transform((n) => Math.round(n * 100) / 100);

const nombre = z.string({ message: "El nombre es obligatorio" }).trim().min(1, "El nombre es obligatorio").max(80);
const categoria = z.string({ message: "La categoría es obligatoria" }).trim().min(1, "La categoría es obligatoria").max(40);

/** Valida los campos y restricciones de export const crearProductoBody = z.object antes de ejecutar la operacion. */
export const crearProductoBody = z.object({
  nombre,
  categoria,
  precio,
  stock: z.coerce.number().int().min(0, "El stock no puede ser negativo").default(0),
});

// El stock no se edita aquí: tiene su propio endpoint
/** Valida los campos y restricciones de export const actualizarProductoBody = z.object antes de ejecutar la operacion. */
export const actualizarProductoBody = z.object({ nombre, categoria, precio });

// O fijas el stock exacto (conteo de inventario) o sumas/restas una cantidad (reposición, merma)
export const stockBody = z
  .object({
    stock: z.coerce.number().int().min(0, "El stock no puede ser negativo").optional(),
    ajuste: z.coerce.number().int().refine((n) => n !== 0, "El ajuste no puede ser 0").optional(),
  })
  .refine((d) => (d.stock === undefined) !== (d.ajuste === undefined), {
    message: "Envía solo `stock` (valor exacto) o solo `ajuste` (+/- cantidad)",
  });

/** Valida los campos y restricciones de export const productosQuery = z.object antes de ejecutar la operacion. */
export const productosQuery = z.object({
  categoria: z.string().trim().min(1).optional(),
  // Solo lo respetan ADMIN y DULCERO; los demás siempre ven los ACTIVOS
  estado: z.enum(["ACTIVO", "INACTIVO", "TODOS"]).optional(),
  stockBajo: z.enum(["true", "false"]).optional(),
});
