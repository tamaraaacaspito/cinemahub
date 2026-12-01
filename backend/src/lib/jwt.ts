/** Firma y verifica tokens de acceso con la identidad y el rol del usuario. */
import jwt, { type SignOptions } from "jsonwebtoken";
import type { RolUsuario } from "@prisma/client";
import { env } from "../config/env";

/** Firma un token HS256 con id como subject y rol en el payload; usa la expiracion configurada. */
export function firmarToken(id: number, rol: RolUsuario): string {
  return jwt.sign({ rol }, env.JWT_SECRET, {
    subject: String(id),
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    algorithm: "HS256",
  });
}

/** Verifica la firma y algoritmo permitidos, y devuelve id y rol; lanza error si falta un subject valido. */
export function verificarToken(token: string): { id: number; rol: RolUsuario } {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || !payload.sub) throw new Error("Token inválido");
  return { id: Number(payload.sub), rol: payload.rol as RolUsuario };
}
