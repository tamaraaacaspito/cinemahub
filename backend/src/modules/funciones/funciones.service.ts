/** Reglas de negocio y operaciones de base de datos del modulo de programacion y consulta de funciones. */
import { Prisma, type EstadoFuncion } from "@prisma/client";
import { fechaDesdeTexto, fechaLima } from "../../lib/fechas";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";
import type { ActualizarFuncionBody, CrearFuncionBody, FuncionesQuery } from "./funciones.schemas";

const LIMPIEZA_MIN = 30; // RN-17
const VIGENTES: EstadoFuncion[] = ["PROGRAMADA", "REPROGRAMADA"];

const calcularFin = (inicio: Date, duracionMin: number) =>
  new Date(inicio.getTime() + (duracionMin + LIMPIEZA_MIN) * 60_000);

const incluir = () =>
  ({
    pelicula: { select: { id: true, titulo: true, duracionMin: true, clasificacion: true, posterUrl: true } },
    sala: { select: { id: true, nombre: true, formato: true } },
    _count: { select: { asientosFuncion: { where: { estado: "DISPONIBLE" } } } },
  }) satisfies Prisma.FuncionInclude;

// Decimal -> number y cuenta de asientos libres, para que el frontend reciba JSON simple
function presentar<T extends { precio: Prisma.Decimal; _count: { asientosFuncion: number } }>(f: T) {
  const { _count, ...resto } = f;
  return { ...resto, precio: Number(f.precio), asientosDisponibles: _count.asientosFuncion };
}

// RN-17: no puede cruzarse con otra función de la MISMA sala (cada función ya incluye sus 30 min de limpieza).
// Se bloquea la fila de la sala para que dos admins no creen funciones solapadas a la vez.
async function validarSinCruce(
  tx: Prisma.TransactionClient,
  salaId: number,
  inicio: Date,
  fin: Date,
  excluirId?: number
) {
  await tx.$queryRaw`SELECT id FROM sala WHERE id = ${salaId} FOR UPDATE`;

  const choque = await tx.funcion.findFirst({
    where: {
      salaId,
      estado: { in: VIGENTES },
      ...(excluirId ? { id: { not: excluirId } } : {}),
      horaInicio: { lt: fin },
      horaFin: { gt: inicio },
    },
    include: { pelicula: { select: { titulo: true } } },
  });

  if (choque) {
    throw new HttpError(409, "La sala está ocupada en ese horario (la limpieza de 30 min cuenta)", {
      conflicto: {
        funcionId: choque.id,
        pelicula: choque.pelicula.titulo,
        horaInicio: choque.horaInicio,
        horaFin: choque.horaFin,
      },
    });
  }
}

// RN-18: las entradas vendidas de una función cancelada/reprogramada pasan a ELEGIBLE_REEMBOLSO
// y se crea un reembolso SOLICITADO por cada venta afectada.
async function generarReembolsos(tx: Prisma.TransactionClient, funcion: { id: number; precio: Prisma.Decimal }) {
  const filtro = { funcionId: funcion.id, estado: "VALIDA" as const, venta: { estado: "CONFIRMADA" as const } };
  const grupos = await tx.entrada.groupBy({ by: ["ventaId"], where: filtro, _count: { _all: true } });
  if (grupos.length === 0) return 0;

  await tx.entrada.updateMany({ where: filtro, data: { estado: "ELEGIBLE_REEMBOLSO" } });
  await tx.reembolso.createMany({
    // Monto = entradas de esta función x precio de la función (sin descuentos ni dulcería)
    data: grupos.map((g) => ({ ventaId: g.ventaId, monto: funcion.precio.mul(g._count._all) })),
  });
  return grupos.length;
}

const deberiaSerFutura = (inicio: Date) => {
  if (inicio.getTime() <= Date.now()) throw new HttpError(400, "La función debe empezar en el futuro");
};

/** Busca funciones segun filtros y limita la informacion segun si quien consulta es administrador. */
export async function listarFunciones(q: FuncionesQuery, esAdmin: boolean) {
  const where: Prisma.FuncionWhereInput = {};
  if (q.fecha) where.fecha = fechaDesdeTexto(q.fecha);
  if (q.peliculaId) where.peliculaId = q.peliculaId;

  if (esAdmin) {
    if (q.salaId) where.salaId = q.salaId;
    if (q.estado) where.estado = q.estado;
  } else {
    // Público: solo funciones vigentes que aún no empezaron, de películas y salas activas
    where.estado = { in: VIGENTES };
    where.horaInicio = { gt: new Date() };
    where.pelicula = { estado: "ACTIVO" };
    where.sala = { estado: "ACTIVO" };
  }

  const funciones = await prisma.funcion.findMany({ where, include: incluir(), orderBy: { horaInicio: "asc" } });
  return funciones.map(presentar);
}

/** Carga una funcion y sus datos relacionados o devuelve un error si no existe. */
export async function obtenerFuncion(id: number) {
  const f = await prisma.funcion.findUnique({ where: { id }, include: incluir() });
  if (!f) throw new HttpError(404, "Función no encontrada");
  return presentar(f);
}

/** Valida sala, pelicula y horario antes de guardar la funcion y crear su disponibilidad por asiento. */
export async function crearFuncion(d: CrearFuncionBody) {
  const [pelicula, sala] = await Promise.all([
    prisma.pelicula.findUnique({ where: { id: d.peliculaId } }),
    prisma.sala.findUnique({ where: { id: d.salaId } }),
  ]);
  if (!pelicula || pelicula.estado !== "ACTIVO") throw new HttpError(400, "La película no existe o está inactiva");
  if (!sala || sala.estado !== "ACTIVO") throw new HttpError(400, "La sala no existe o está inactiva");
  deberiaSerFutura(d.horaInicio);

  const fin = calcularFin(d.horaInicio, pelicula.duracionMin);

  const id = await prisma.$transaction(async (tx) => {
    await validarSinCruce(tx, sala.id, d.horaInicio, fin);

    const f = await tx.funcion.create({
      data: {
        peliculaId: pelicula.id,
        salaId: sala.id,
        fecha: fechaLima(d.horaInicio),
        horaInicio: d.horaInicio,
        horaFin: fin,
        precio: d.precio,
      },
    });
    // Una fila por cada asiento de la sala: sin esto el mapa de asientos quedaría vacío
    const asientos = await tx.asiento.findMany({ where: { salaId: sala.id }, select: { id: true } });
    await tx.asientoFuncion.createMany({ data: asientos.map((a) => ({ funcionId: f.id, asientoId: a.id })) });
    return f.id;
  });

  return obtenerFuncion(id);
}

/** Comprueba que la funcion exista y aplica los cambios permitidos tras validar conflictos de horario. */
export async function actualizarFuncion(id: number, d: ActualizarFuncionBody) {
  await prisma.$transaction(async (tx) => {
    const f = await tx.funcion.findUnique({ where: { id }, include: { pelicula: true } });
    if (!f) throw new HttpError(404, "Función no encontrada");
    if (!VIGENTES.includes(f.estado)) throw new HttpError(409, `No se puede editar una función ${f.estado.toLowerCase()}`);

    const cambiaHorario = !!d.horaInicio && d.horaInicio.getTime() !== f.horaInicio.getTime();
    const cambiaPelicula = !!d.peliculaId && d.peliculaId !== f.peliculaId;

    if (cambiaHorario || cambiaPelicula) {
      const ocupados = await tx.asientoFuncion.count({
        where: { funcionId: id, estado: { in: ["RESERVADO", "VENDIDO"] } },
      });
      if (ocupados > 0) {
        throw new HttpError(
          409,
          "La función ya tiene asientos reservados o vendidos. Para mover el horario usa «reprogramar»; para cambiar de película, cancélala y crea otra"
        );
      }
    }

    let pelicula = f.pelicula;
    if (cambiaPelicula) {
      const nueva = await tx.pelicula.findUnique({ where: { id: d.peliculaId! } });
      if (!nueva || nueva.estado !== "ACTIVO") throw new HttpError(400, "La película no existe o está inactiva");
      pelicula = nueva;
    }

    const inicio = d.horaInicio ?? f.horaInicio;
    if (cambiaHorario) deberiaSerFutura(inicio);
    const fin = calcularFin(inicio, pelicula.duracionMin);

    if (cambiaHorario || cambiaPelicula) await validarSinCruce(tx, f.salaId, inicio, fin, id);

    await tx.funcion.update({
      where: { id },
      data: {
        peliculaId: pelicula.id,
        horaInicio: inicio,
        horaFin: fin,
        fecha: fechaLima(inicio),
        ...(d.precio !== undefined ? { precio: d.precio } : {}),
      },
    });
  });

  return obtenerFuncion(id);
}

/** Cancela la funcion y aplica las reglas de negocio asociadas a sus reservas y ventas. */
export async function cancelarFuncion(id: number) {
  const reembolsos = await prisma.$transaction(async (tx) => {
    const f = await tx.funcion.findUnique({ where: { id } });
    if (!f) throw new HttpError(404, "Función no encontrada");
    if (!VIGENTES.includes(f.estado)) throw new HttpError(409, `La función ya está ${f.estado.toLowerCase()}`);

    await tx.funcion.update({ where: { id }, data: { estado: "CANCELADA" } });

    // Las reservas temporales se liberan; los asientos VENDIDOS se conservan como historial (RN-16)
    await tx.asientoFuncion.updateMany({
      where: { funcionId: id, estado: "RESERVADO" },
      data: { estado: "DISPONIBLE", reservadoHasta: null, reservadoPorId: null },
    });

    return generarReembolsos(tx, f);
  });

  return { funcion: await obtenerFuncion(id), reembolsosCreados: reembolsos };
}

/** Cambia el horario de la funcion solo si el nuevo horario cumple las reglas de programacion. */
export async function reprogramarFuncion(id: number, horaInicio: Date) {
  const reembolsos = await prisma.$transaction(async (tx) => {
    const f = await tx.funcion.findUnique({ where: { id }, include: { pelicula: true } });
    if (!f) throw new HttpError(404, "Función no encontrada");
    if (!VIGENTES.includes(f.estado)) throw new HttpError(409, `No se puede reprogramar una función ${f.estado.toLowerCase()}`);
    if (horaInicio.getTime() === f.horaInicio.getTime()) throw new HttpError(400, "El nuevo horario es igual al actual");
    deberiaSerFutura(horaInicio);

    const fin = calcularFin(horaInicio, f.pelicula.duracionMin);
    await validarSinCruce(tx, f.salaId, horaInicio, fin, id);

    await tx.funcion.update({
      where: { id },
      data: { horaInicio, horaFin: fin, fecha: fechaLima(horaInicio), estado: "REPROGRAMADA" },
    });
    return generarReembolsos(tx, f);
  });

  return { funcion: await obtenerFuncion(id), reembolsosCreados: reembolsos };
}
