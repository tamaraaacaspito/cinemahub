import { z } from "zod";

const nombre = z.string({ message: "El nombre es obligatorio" }).trim().min(1, "El nombre es obligatorio").max(60);
const formato = z.string().trim().min(1).max(20).default("2D"); // 2D, IMAX...

// Al crear se define el tamaño: se generan los asientos (filas A, B, C... x columnas 1..N)
export const crearSalaBody = z.object({
  nombre,
  formato,
  filas: z.coerce.number().int().min(1).max(26, "Máximo 26 filas (A-Z)"),
  columnas: z.coerce.number().int().min(1).max(30, "Máximo 30 columnas"),
});

// Después de creada, el tamaño no se edita (los asientos ya existen y tienen historial)
export const actualizarSalaBody = z.object({ nombre, formato });
