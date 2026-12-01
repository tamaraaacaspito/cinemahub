import { z } from "zod";

export const reembolsosQuery = z.object({
  estado: z.enum(["SOLICITADO", "APROBADO", "RECHAZADO"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const resolverBody = z.object({
  estado: z.enum(["APROBADO", "RECHAZADO"], { message: "El estado debe ser APROBADO o RECHAZADO" }),
});
