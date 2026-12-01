/** Esquemas Zod del modulo de consulta y administracion de promociones; definen las entradas aceptadas por la API. */
import { z } from "zod";

const fecha = z
  .string({ message: "La fecha es obligatoria" })
  .datetime({ offset: true, message: "Usa formato ISO con zona, p. ej. 2026-12-01T00:00:00-05:00" })
  .transform((s) => new Date(s));

export const promocionBody = z
  .object({
    nombre: z.string({ message: "El nombre es obligatorio" }).trim().min(1, "El nombre es obligatorio").max(80),
    tipo: z.enum(["PORCENTAJE", "MONTO"], { message: "El tipo debe ser PORCENTAJE o MONTO" }),
    valor: z.coerce
      .number({ message: "El valor debe ser un número" })
      .positive("El valor debe ser mayor que 0")
      .max(10000)
      .transform((n) => Math.round(n * 100) / 100),
    vigenteDesde: fecha,
    vigenteHasta: fecha,
  })
  .superRefine((d, ctx) => {
    if (d.tipo === "PORCENTAJE" && d.valor > 100) {
      ctx.addIssue({ code: "custom", path: ["valor"], message: "El porcentaje no puede superar 100" });
    }
    if (d.vigenteHasta <= d.vigenteDesde) {
      ctx.addIssue({ code: "custom", path: ["vigenteHasta"], message: "La fecha final debe ser posterior a la inicial" });
    }
  });

/** Valida los campos y restricciones de export const promocionesQuery = z.object antes de ejecutar la operacion. */
export const promocionesQuery = z.object({
  // Solo ADMIN: ACTIVO | INACTIVO | TODOS. Para el resto siempre son las vigentes hoy.
  estado: z.enum(["ACTIVO", "INACTIVO", "TODOS"]).optional(),
});
