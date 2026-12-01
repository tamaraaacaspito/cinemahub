/** Reglas de negocio y operaciones de base de datos del modulo de administracion de cuentas, roles y estados. */
import bcrypt from "bcryptjs";
import { Prisma, type EstadoGeneral } from "@prisma/client";
import type { z } from "zod";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";
import type { actualizarUsuarioBody, crearUsuarioBody, usuariosQuery } from "./usuarios.schemas";

type Actor = { id: number; rol: string };

const publico = { id: true, nombre: true, email: true, rol: true, estado: true } as const;

const esDuplicado = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

// No dejar el sistema sin ningún administrador activo
async function exigirOtroAdminActivo(excluirId: number) {
  const otros = await prisma.usuario.count({ where: { rol: "ADMIN", estado: "ACTIVO", id: { not: excluirId } } });
  if (otros === 0) throw new HttpError(409, "Debe quedar al menos un administrador activo");
}

/** Lista usuarios aplicando filtros de rol, estado y texto de busqueda. */
export function listarUsuarios(q: z.infer<typeof usuariosQuery>) {
  return prisma.usuario.findMany({
    where: {
      ...(q.rol ? { rol: q.rol } : {}),
      ...(q.estado ? { estado: q.estado } : {}),
      ...(q.q
        ? { OR: [{ nombre: { contains: q.q, mode: "insensitive" } }, { email: { contains: q.q, mode: "insensitive" } }] }
        : {}),
    },
    select: publico,
    orderBy: { nombre: "asc" },
  });
}

/** Crea un usuario y almacena su contrasena como hash, nunca como texto plano. */
export async function crearUsuario(d: z.infer<typeof crearUsuarioBody>) {
  try {
    return await prisma.usuario.create({
      data: { nombre: d.nombre, email: d.email, rol: d.rol, passwordHash: await bcrypt.hash(d.password, 10) },
      select: publico,
    });
  } catch (e) {
    if (esDuplicado(e)) throw new HttpError(409, "Ya existe una cuenta con ese correo");
    throw e;
  }
}

/** Actualiza los datos permitidos y protege las reglas de rol y cuenta del usuario actor. */
export async function actualizarUsuario(id: number, d: z.infer<typeof actualizarUsuarioBody>, actor: Actor) {
  const actual = await prisma.usuario.findUnique({ where: { id }, select: publico });
  if (!actual) throw new HttpError(404, "Usuario no encontrado");

  if (id === actor.id && d.rol !== actual.rol) throw new HttpError(400, "No puedes cambiar tu propio rol");
  if (actual.rol === "ADMIN" && actual.estado === "ACTIVO" && d.rol !== "ADMIN") await exigirOtroAdminActivo(id);

  try {
    return await prisma.usuario.update({
      where: { id },
      data: {
        nombre: d.nombre,
        email: d.email,
        rol: d.rol,
        ...(d.password ? { passwordHash: await bcrypt.hash(d.password, 10) } : {}),
      },
      select: publico,
    });
  } catch (e) {
    if (esDuplicado(e)) throw new HttpError(409, "Ya existe una cuenta con ese correo");
    throw e;
  }
}

// RN-16: los usuarios no se borran, se desactivan (requireAuth ya rechaza a los inactivos)
export async function cambiarEstadoUsuario(id: number, estado: EstadoGeneral, actor: Actor) {
  const actual = await prisma.usuario.findUnique({ where: { id }, select: publico });
  if (!actual) throw new HttpError(404, "Usuario no encontrado");

  if (estado === "INACTIVO") {
    if (id === actor.id) throw new HttpError(400, "No puedes desactivar tu propia cuenta");
    if (actual.rol === "ADMIN" && actual.estado === "ACTIVO") await exigirOtroAdminActivo(id);
  }
  return prisma.usuario.update({ where: { id }, data: { estado }, select: publico });
}
