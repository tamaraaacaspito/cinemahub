/** Convierte rutas inexistentes y errores de validacion o ejecucion en respuestas JSON HTTP coherentes. */
import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../lib/httpError";

/** Expone notFound como parte de la infraestructura compartida del backend. */
export const notFound: RequestHandler = () => {
  throw new HttpError(404, "Ruta no encontrada");
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { mensaje: err.message, detalles: err.detalles } });
    return;
  }
  // Errores de validación lanzados con esquema.parse(...) dentro de los controladores
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        mensaje: "Datos inválidos",
        detalles: err.issues.map((i) => ({ campo: i.path.join("."), mensaje: i.message })),
      },
    });
    return;
  }
  // JSON mal formado en el body
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: { mensaje: "El cuerpo de la petición no es JSON válido" } });
    return;
  }
  console.error(err);
  res.status(500).json({ error: { mensaje: "Error interno del servidor" } });
};
