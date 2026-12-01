/** Reune validaciones Zod reutilizables para identificadores y estados generales. */
import { z } from "zod";

export const idParam = z.object({
  id: z.coerce.number().int().positive("El id no es válido"),
});

export const estadoGeneralBody = z.object({
  estado: z.enum(["ACTIVO", "INACTIVO"], { message: "El estado debe ser ACTIVO o INACTIVO" }),
});
