/** Anade identidad a una solicitud publica solo si presenta un token vigente; en caso contrario continua como anonima. */
import type { RequestHandler } from "express";
import { verificarToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";

// Para rutas públicas que muestran más cosas a un ADMIN (p. ej. películas inactivas).
// Si no hay token, o es inválido, la petición sigue como anónima.
export const authOpcional: RequestHandler = async (req, _res, next) => {
  const cabecera = req.headers.authorization;
  if (cabecera?.startsWith("Bearer ")) {
    try {
      const { id } = verificarToken(cabecera.slice(7));
      const u = await prisma.usuario.findUnique({ where: { id }, select: { id: true, rol: true, estado: true } });
      if (u && u.estado === "ACTIVO") req.user = { id: u.id, rol: u.rol };
    } catch {
      /* token inválido: se trata como anónimo */
    }
  }
  next();
};
