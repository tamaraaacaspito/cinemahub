/** Reglas de negocio y operaciones de base de datos del modulo de seleccion temporal de asientos y administracion de reservas. */
import type { Prisma } from "@prisma/client";
import { env } from "../../config/env";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";

const VIGENTES = ["PROGRAMADA", "REPROGRAMADA"] as const;
const etiqueta = (a: { fila: string; numero: number }) => `${a.fila}${a.numero}`;
const LIBRE = { estado: "DISPONIBLE" as const, reservadoHasta: null, reservadoPorId: null };

// Una reserva está "activa" si el asiento sigue RESERVADO y su plazo no venció
const reservaActiva = (funcionId: number, usuarioId: number, ahora: Date): Prisma.AsientoFuncionWhereInput => ({
  funcionId,
  reservadoPorId: usuarioId,
  estado: "RESERVADO",
  reservadoHasta: { gt: ahora },
});

// Mapa de asientos de una función (público). Si hay sesión, marca los asientos propios.
export async function obtenerMapa(funcionId: number, usuarioId?: number) {
  const funcion = await prisma.funcion.findUnique({
    where: { id: funcionId },
    select: {
      id: true,
      estado: true,
      horaInicio: true,
      precio: true,
      pelicula: { select: { id: true, titulo: true } },
      sala: { select: { id: true, nombre: true, formato: true, filas: true, columnas: true } },
    },
  });
  if (!funcion) throw new HttpError(404, "Función no encontrada");

  const ahora = new Date();
  const filas = await prisma.asientoFuncion.findMany({
    where: { funcionId },
    select: { estado: true, reservadoHasta: true, reservadoPorId: true, asiento: { select: { fila: true, numero: true } } },
    orderBy: [{ asiento: { fila: "asc" } }, { asiento: { numero: "asc" } }],
  });

  let expiraEn: Date | null = null;
  const asientos = filas.map((r) => {
    // Reserva vencida pero aún no limpiada por la tarea: se muestra como disponible
    const vencida = r.estado === "RESERVADO" && (!r.reservadoHasta || r.reservadoHasta <= ahora);
    const estado = vencida ? "DISPONIBLE" : r.estado;
    const esMio = !!usuarioId && estado === "RESERVADO" && r.reservadoPorId === usuarioId;
    if (esMio && r.reservadoHasta && (!expiraEn || r.reservadoHasta < expiraEn)) expiraEn = r.reservadoHasta;
    return { codigo: etiqueta(r.asiento), fila: r.asiento.fila, numero: r.asiento.numero, estado, esMio };
  });

  return {
    funcion: { ...funcion, precio: Number(funcion.precio) },
    asientos,
    reservaMia: expiraEn ? { expiraEn } : null,
  };
}

function armarReserva(
  funcionId: number,
  precio: Prisma.Decimal,
  asientos: { fila: string; numero: number }[],
  expiraEn: Date
) {
  const codigos = asientos.map(etiqueta).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  return {
    funcionId,
    asientos: codigos,
    expiraEn,
    segundosRestantes: Math.max(0, Math.round((expiraEn.getTime() - Date.now()) / 1000)),
    subtotalEntradas: Math.round(Number(precio) * codigos.length * 100) / 100,
  };
}

// Reserva temporal (RN-03, RN-04, RN-05).
// - Reemplaza la reserva anterior del mismo usuario en esa función (cambiar de asientos).
// - El plazo corre desde la primera selección: cambiar de asientos NO lo reinicia.
// - Es atómica: o quedan todos los asientos pedidos, o ninguno (y se conserva la reserva anterior).
export async function reservar(funcionId: number, usuarioId: number, codigos: string[]) {
  const pedidos = [...new Set(codigos)].map((c) => ({ fila: c[0], numero: Number(c.slice(1)) }));
  const ahora = new Date();

  return prisma.$transaction(async (tx) => {
    const funcion = await tx.funcion.findUnique({
      where: { id: funcionId },
      select: { id: true, estado: true, horaInicio: true, precio: true },
    });
    if (!funcion) throw new HttpError(404, "Función no encontrada");
    if (!VIGENTES.includes(funcion.estado as (typeof VIGENTES)[number])) {
      throw new HttpError(409, `La función está ${funcion.estado.toLowerCase()}: no admite reservas`);
    }
    if (funcion.horaInicio <= ahora) throw new HttpError(409, "La función ya comenzó");

    // Plazo: el de la reserva anterior si existe; si no, ahora + RESERVA_MINUTOS
    const previas = await tx.asientoFuncion.findMany({
      where: reservaActiva(funcionId, usuarioId, ahora),
      select: { reservadoHasta: true },
    });
    const expiraEn = previas.length
      ? new Date(Math.min(...previas.map((p) => p.reservadoHasta!.getTime())))
      : new Date(ahora.getTime() + env.RESERVA_MINUTOS * 60_000);

    // Soltar lo que este usuario tenía reservado en la función (vigente o vencido)
    await tx.asientoFuncion.updateMany({
      where: { funcionId, reservadoPorId: usuarioId, estado: "RESERVADO" },
      data: LIBRE,
    });

    const existentes = await tx.asientoFuncion.findMany({
      where: { funcionId, OR: pedidos.map((p) => ({ asiento: { fila: p.fila, numero: p.numero } })) },
      select: { id: true, asiento: { select: { fila: true, numero: true } } },
    });
    if (existentes.length !== pedidos.length) {
      const hay = new Set(existentes.map((e) => etiqueta(e.asiento)));
      throw new HttpError(400, "Algunos asientos no existen en esta sala", {
        inexistentes: pedidos.map(etiqueta).filter((c) => !hay.has(c)),
      });
    }
    const ids = existentes.map((e) => e.id);

    // Un solo UPDATE condicionado: gana quien llega primero; el otro no coincide con el WHERE (RN-04)
    const r = await tx.asientoFuncion.updateMany({
      where: {
        id: { in: ids },
        OR: [{ estado: "DISPONIBLE" }, { estado: "RESERVADO", reservadoHasta: { lte: ahora } }],
      },
      data: { estado: "RESERVADO", reservadoHasta: expiraEn, reservadoPorId: usuarioId },
    });

    if (r.count !== ids.length) {
      const estados = await tx.asientoFuncion.findMany({
        where: { id: { in: ids } },
        select: { estado: true, reservadoPorId: true, asiento: { select: { fila: true, numero: true } } },
      });
      const noDisponibles = estados
        .filter((e) => !(e.estado === "RESERVADO" && e.reservadoPorId === usuarioId))
        .map((e) => etiqueta(e.asiento));
      // Lanzar el error revierte todo: el usuario conserva su reserva anterior
      throw new HttpError(409, "Algunos asientos ya no están disponibles", { noDisponibles });
    }

    return armarReserva(funcionId, funcion.precio, existentes.map((e) => e.asiento), expiraEn);
  });
}

/** Devuelve la reserva vigente del usuario y su hora de expiracion; devuelve null si no tiene asientos vigentes. */
export async function obtenerMiReserva(funcionId: number, usuarioId: number) {
  const funcion = await prisma.funcion.findUnique({ where: { id: funcionId }, select: { id: true, precio: true } });
  if (!funcion) throw new HttpError(404, "Función no encontrada");

  const filas = await prisma.asientoFuncion.findMany({
    where: reservaActiva(funcionId, usuarioId, new Date()),
    select: { reservadoHasta: true, asiento: { select: { fila: true, numero: true } } },
  });
  if (filas.length === 0) return null;

  const expiraEn = new Date(Math.min(...filas.map((f) => f.reservadoHasta!.getTime())));
  return armarReserva(funcionId, funcion.precio, filas.map((f) => f.asiento), expiraEn);
}

// Libera la reserva del usuario en esa función (botón "cancelar" o volver atrás)
export async function liberarMiReserva(funcionId: number, usuarioId: number) {
  const r = await prisma.asientoFuncion.updateMany({
    where: { funcionId, reservadoPorId: usuarioId, estado: "RESERVADO" },
    data: LIBRE,
  });
  return r.count;
}

// Para la Fase 5 (ventas): asientos que el usuario tiene reservados y vigentes en la función.
export function reservaVigenteDelUsuario(tx: Prisma.TransactionClient, funcionId: number, usuarioId: number) {
  return tx.asientoFuncion.findMany({
    where: reservaActiva(funcionId, usuarioId, new Date()),
    select: { id: true, asientoId: true, reservadoHasta: true },
  });
}

// Tarea periódica (RN-05): devuelve a DISPONIBLE los asientos con plazo vencido
export async function liberarReservasVencidas() {
  const r = await prisma.asientoFuncion.updateMany({
    where: { estado: "RESERVADO", reservadoHasta: { lt: new Date() } },
    data: LIBRE,
  });
  return r.count;
}
