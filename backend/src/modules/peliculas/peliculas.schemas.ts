import { z } from "zod";

export const peliculaBody = z.object({
  titulo: z.string({ message: "El título es obligatorio" }).trim().min(1, "El título es obligatorio").max(150),
  sinopsis: z.string({ message: "La sinopsis es obligatoria" }).trim().min(1, "La sinopsis es obligatoria").max(2000),
  duracionMin: z.coerce.number({ message: "La duración debe ser un número" }).int().min(1).max(600),
  clasificacion: z.enum(["APT", "+14", "+18"], { message: "La clasificación debe ser APT, +14 o +18" }),
  generos: z
    .array(z.string().trim().min(1), { message: "Indica al menos un género" })
    .min(1, "Indica al menos un género")
    .max(5, "Máximo 5 géneros"),
  posterUrl: z.string().trim().url("La URL del póster no es válida").nullish(),
});

export const peliculasQuery = z.object({
  genero: z.string().trim().min(1).optional(),
  q: z.string().trim().min(1).optional(),
  // Solo lo respeta un ADMIN; para los demás siempre es ACTIVO
  estado: z.enum(["ACTIVO", "INACTIVO", "TODOS"]).optional(),
  // true = solo películas con funciones futuras (Cartelera)
  enCartelera: z.enum(["true", "false"]).optional(),
});

export type PeliculaBody = z.infer<typeof peliculaBody>;
export type PeliculasQuery = z.infer<typeof peliculasQuery>;
