/** Reglas de negocio y operaciones de base de datos del modulo de registro, acceso y consulta de identidad. */
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { HttpError } from "../../lib/httpError";
import { firmarToken } from "../../lib/jwt";
import { prisma } from "../../lib/prisma";
import type { LoginInput, RegistroInput } from "./auth.schemas";

// Nunca devolvemos passwordHash
const seleccionPublica = { id: true, nombre: true, email: true, rol: true, estado: true } as const;

/** Valida el registro, fuerza el rol CLIENTE, cifra la contrasena y crea la cuenta antes de emitir su token. */
export async function registrarCliente({ nombre, email, password }: RegistroInput) {
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    // El rol siempre es CLIENTE: los demás roles los crea un ADMIN desde /usuarios
    const usuario = await prisma.usuario.create({
      data: { nombre, email, passwordHash, rol: "CLIENTE" },
      select: seleccionPublica,
    });
    return { usuario, token: firmarToken(usuario.id, usuario.rol) };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new HttpError(409, "Ya existe una cuenta con ese correo");
    }
    throw e;
  }
}

/** Busca la cuenta por correo, compara el hash de contrasena y emite un token solo si la cuenta esta activa. */
export async function iniciarSesion({ email, password }: LoginInput) {
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  const ok = usuario ? await bcrypt.compare(password, usuario.passwordHash) : false;
  // Mismo mensaje si el correo no existe o la clave falla (no revelar qué cuentas existen)
  if (!usuario || !ok) throw new HttpError(401, "Correo o contraseña incorrectos");
  if (usuario.estado !== "ACTIVO") throw new HttpError(403, "Tu cuenta está inactiva. Contacta al administrador");

  return {
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol, estado: usuario.estado },
    token: firmarToken(usuario.id, usuario.rol),
  };
}

/** Consulta y devuelve solo los campos publicos de la cuenta; nunca expone el hash de contrasena. */
export async function obtenerPerfil(id: number) {
  const usuario = await prisma.usuario.findUnique({ where: { id }, select: seleccionPublica });
  if (!usuario) throw new HttpError(404, "Usuario no encontrado");
  return usuario;
}
