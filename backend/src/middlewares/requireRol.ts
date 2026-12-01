/** Restringe el acceso a los roles indicados despues de comprobar que hay una sesion autenticada. */
import type { RequestHandler } from "express";
import type { RolUsuario } from "@prisma/client";
import { HttpError } from "../lib/httpError";

// Uso: router.post("/", requireAuth, requireRol("ADMIN"), handler)
export const requireRol =
  (...roles: RolUsuario[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new HttpError(401, "Debes iniciar sesión");
    if (!roles.includes(req.user.rol)) throw new HttpError(403, "No tienes permiso para esta acción");
    next();
  };
