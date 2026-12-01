import jwt, { type SignOptions } from "jsonwebtoken";
import type { RolUsuario } from "@prisma/client";
import { env } from "../config/env";

export function firmarToken(id: number, rol: RolUsuario): string {
  return jwt.sign({ rol }, env.JWT_SECRET, {
    subject: String(id),
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    algorithm: "HS256",
  });
}

export function verificarToken(token: string): { id: number; rol: RolUsuario } {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || !payload.sub) throw new Error("Token inválido");
  return { id: Number(payload.sub), rol: payload.rol as RolUsuario };
}
