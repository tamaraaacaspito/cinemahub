/** Valida y normaliza el cuerpo JSON con Zod antes de que llegue al controlador. */
import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";
import { HttpError } from "../lib/httpError";

// Valida req.body con un esquema zod y lo reemplaza por los datos ya limpios.
export const validarBody =
  (esquema: ZodTypeAny): RequestHandler =>
  (req, _res, next) => {
    const r = esquema.safeParse(req.body);
    if (!r.success) {
      throw new HttpError(
        400,
        "Datos inválidos",
        r.error.issues.map((i) => ({ campo: i.path.join("."), mensaje: i.message }))
      );
    }
    req.body = r.data;
    next();
  };
