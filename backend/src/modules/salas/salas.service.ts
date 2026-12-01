/** Reglas de negocio y operaciones de base de datos del modulo de administracion de salas y generacion de asientos. */
import type { EstadoGeneral } from "@prisma/client";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";
import type { z } from "zod";
import type { actualizarSalaBody, crearSalaBody } from "./salas.schemas";

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Consulta las salas registradas y sus datos de capacidad. */
export async function listarSalas() {
  const salas = await prisma.sala.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { asientos: true } } },
  });
  return salas.map(({ _count, ...s }) => ({ ...s, totalAsientos: _count.asientos }));
}

/** Crea la sala y sus asientos asociados en la base de datos. */
export async function crearSala(d: z.infer<typeof crearSalaBody>) {
  return prisma.$transaction(async (tx) => {
    const sala = await tx.sala.create({ data: d });
    const asientos: { salaId: number; fila: string; numero: number }[] = [];
    for (let f = 0; f < d.filas; f++) {
      for (let n = 1; n <= d.columnas; n++) asientos.push({ salaId: sala.id, fila: LETRAS[f], numero: n });
    }
    await tx.asiento.createMany({ data: asientos });
    return { ...sala, totalAsientos: asientos.length };
  });
}

/** Comprueba que la sala exista y actualiza sus datos editables. */
export async function actualizarSala(id: number, d: z.infer<typeof actualizarSalaBody>) {
  const existe = await prisma.sala.findUnique({ where: { id }, select: { id: true } });
  if (!existe) throw new HttpError(404, "Sala no encontrada");
  return prisma.sala.update({ where: { id }, data: d });
}

/** Activa o desactiva la sala sin eliminar asientos ni historial. */
export async function cambiarEstadoSala(id: number, estado: EstadoGeneral) {
  const existe = await prisma.sala.findUnique({ where: { id }, select: { id: true } });
  if (!existe) throw new HttpError(404, "Sala no encontrada");

  if (estado === "INACTIVO") {
    const n = await prisma.funcion.count({
      where: { salaId: id, estado: { in: ["PROGRAMADA", "REPROGRAMADA"] }, horaInicio: { gt: new Date() } },
    });
    if (n > 0) {
      throw new HttpError(409, "La sala tiene funciones programadas. Cancélalas antes de desactivarla", {
        funcionesProgramadas: n,
      });
    }
  }
  return prisma.sala.update({ where: { id }, data: { estado } });
}
