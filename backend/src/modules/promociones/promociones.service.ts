/** Reglas de negocio y operaciones de base de datos del modulo de consulta y administracion de promociones. */
import type { EstadoGeneral, Prisma } from "@prisma/client";
import type { z } from "zod";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";
import type { promocionBody } from "./promociones.schemas";

type Promocion = Prisma.PromocionGetPayload<object>;

function presentar(p: Promocion) {
  const ahora = new Date();
  return {
    id: p.id,
    nombre: p.nombre,
    tipo: p.tipo,
    valor: Number(p.valor),
    vigenteDesde: p.vigenteDesde,
    vigenteHasta: p.vigenteHasta,
    estado: p.estado,
    vigente: p.estado === "ACTIVO" && p.vigenteDesde <= ahora && p.vigenteHasta >= ahora,
  };
}

/** Consulta promociones y filtra por estado, con visibilidad ampliada para administradores. */
export async function listarPromociones(esAdmin: boolean, estado?: "ACTIVO" | "INACTIVO" | "TODOS") {
  const ahora = new Date();
  const where: Prisma.PromocionWhereInput = esAdmin
    ? estado && estado !== "TODOS"
      ? { estado }
      : {}
    : { estado: "ACTIVO", vigenteDesde: { lte: ahora }, vigenteHasta: { gte: ahora } };

  const lista = await prisma.promocion.findMany({ where, orderBy: { vigenteHasta: "desc" } });
  return lista.map(presentar);
}

/** Guarda una promocion despues de recibir datos validados. */
export async function crearPromocion(d: z.infer<typeof promocionBody>) {
  return presentar(await prisma.promocion.create({ data: d }));
}

/** Comprueba que la promocion exista y guarda sus nuevos datos. */
export async function actualizarPromocion(id: number, d: z.infer<typeof promocionBody>) {
  const existe = await prisma.promocion.findUnique({ where: { id }, select: { id: true } });
  if (!existe) throw new HttpError(404, "Promoción no encontrada");
  // Las ventas ya hechas guardan su descuento calculado, así que editar no las altera
  return presentar(await prisma.promocion.update({ where: { id }, data: d }));
}

// RN-16: las promociones no se borran, se desactivan
export async function cambiarEstadoPromocion(id: number, estado: EstadoGeneral) {
  const existe = await prisma.promocion.findUnique({ where: { id }, select: { id: true } });
  if (!existe) throw new HttpError(404, "Promoción no encontrada");
  return presentar(await prisma.promocion.update({ where: { id }, data: { estado } }));
}
