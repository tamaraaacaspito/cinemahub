import { z } from "zod";

export const pedidosQuery = z.object({
  estado: z.enum(["PENDIENTE", "ENTREGADO"]).default("PENDIENTE"),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const ventaIdParam = z.object({ ventaId: z.coerce.number().int().positive("El id no es válido") });
