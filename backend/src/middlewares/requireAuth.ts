/** Exige token valido y consulta el estado y rol actuales del usuario antes de continuar. */
import type { RequestHandler } from "express";
import { HttpError } from "../lib/httpError";
import { verificarToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";

// Exige un token válido (Authorization: Bearer <token>) y deja el usuario en req.user.
// Consulta la BD en cada petición: si un admin desactiva a alguien (RN-16) o le cambia el rol,
// el efecto es inmediato y no hay que esperar a que venza el token.
export const requireAuth: RequestHandler = async (req, _res, next) => {
  const cabecera = req.headers.authorization;
  if (!cabecera?.startsWith("Bearer ")) throw new HttpError(401, "Falta el token de acceso");

  let payload: { id: number; rol: string };
  try {
    payload = verificarToken(cabecera.slice(7));
  } catch {
    throw new HttpError(401, "Token inválido o vencido");
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: payload.id },
    select: { id: true, rol: true, estado: true },
  });
  if (!usuario || usuario.estado !== "ACTIVO") throw new HttpError(401, "Usuario no disponible");

  req.user = { id: usuario.id, rol: usuario.rol };
  next();
};
