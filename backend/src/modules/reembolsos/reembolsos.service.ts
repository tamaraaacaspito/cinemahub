/** Reglas de negocio y operaciones de base de datos del modulo de consulta y resolucion de solicitudes. */
import type { Prisma, RolUsuario } from "@prisma/client";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";

type Usuario = { id: number; rol: RolUsuario };

const LIBRE = { estado: "DISPONIBLE" as const, reservadoHasta: null, reservadoPorId: null, ventaId: null };

const incluir = () =>
  ({
    venta: {
      select: {
        id: true,
        total: true,
        metodoPago: true,
        clienteNombre: true,
        cliente: { select: { nombre: true, email: true } },
        entradas: {
          select: {
            estado: true,
            asiento: { select: { fila: true, numero: true } },
            funcion: {
              select: {
                id: true,
                estado: true,
                horaInicio: true,
                pelicula: { select: { titulo: true } },
                sala: { select: { nombre: true } },
              },
            },
          },
        },
      },
    },
  }) satisfies Prisma.ReembolsoInclude;

type ReembolsoCompleto = Prisma.ReembolsoGetPayload<{ include: ReturnType<typeof incluir> }>;

function presentar(r: ReembolsoCompleto) {
  const { venta } = r;
  return {
    id: r.id,
    estado: r.estado,
    monto: Number(r.monto),
    fecha: r.fecha,
    venta: {
      id: venta.id,
      total: Number(venta.total),
      metodoPago: venta.metodoPago,
      cliente: venta.cliente
        ? { nombre: venta.cliente.nombre, email: venta.cliente.email }
        : { nombre: venta.clienteNombre, email: null },
    },
    funcion: venta.entradas[0]?.funcion ?? null,
    entradas: venta.entradas
      .map((e) => ({ asiento: `${e.asiento.fila}${e.asiento.numero}`, estado: e.estado }))
      .sort((a, b) => a.asiento.localeCompare(b.asiento, "es", { numeric: true })),
  };
}

/** Lista las solicitudes filtradas; los clientes solo consultan reembolsos de sus propias ventas. */
export async function listarReembolsos(u: Usuario, q: { estado?: "SOLICITADO" | "APROBADO" | "RECHAZADO"; limit: number }) {
  const where: Prisma.ReembolsoWhereInput = {
    ...(q.estado ? { estado: q.estado } : {}),
    // El cliente solo ve los reembolsos de sus propias compras
    ...(u.rol === "ADMIN" ? {} : { venta: { clienteId: u.id } }),
  };
  const lista = await prisma.reembolso.findMany({
    where,
    include: incluir(),
    orderBy: [{ fecha: "desc" }],
    take: q.limit,
  });
  return lista.map(presentar);
}

async function cargar(id: number) {
  const r = await prisma.reembolso.findUnique({ where: { id }, include: incluir() });
  if (!r) throw new HttpError(404, "Reembolso no encontrado");
  return presentar(r);
}

// RN-18: el admin aprueba o rechaza lo que Funciones dejó como SOLICITADO.
export async function resolverReembolso(id: number, estado: "APROBADO" | "RECHAZADO") {
  await prisma.$transaction(async (tx) => {
    const r = await tx.reembolso.findUnique({ where: { id }, select: { id: true, ventaId: true } });
    if (!r) throw new HttpError(404, "Reembolso no encontrado");

    // Solo se resuelve una vez (evita doble clic o dos admins a la vez)
    const c = await tx.reembolso.updateMany({ where: { id, estado: "SOLICITADO" }, data: { estado } });
    if (c.count === 0) throw new HttpError(409, "Este reembolso ya fue resuelto");

    const entradas = await tx.entrada.findMany({
      where: { ventaId: r.ventaId, estado: "ELEGIBLE_REEMBOLSO" },
      select: { id: true, funcionId: true, asientoId: true, funcion: { select: { estado: true, horaInicio: true } } },
    });
    const ids = entradas.map((e) => e.id);

    if (estado === "APROBADO") {
      await tx.entrada.updateMany({ where: { id: { in: ids } }, data: { estado: "ANULADA" } });

      // Si la función sigue en pie y no ha empezado (fue reprogramada), el asiento vuelve a la venta
      const reutilizables = entradas.filter((e) => e.funcion.estado !== "CANCELADA" && e.funcion.horaInicio > new Date());
      if (reutilizables.length) {
        await tx.asientoFuncion.updateMany({
          where: {
            estado: "VENDIDO",
            ventaId: r.ventaId,
            OR: reutilizables.map((e) => ({ funcionId: e.funcionId, asientoId: e.asientoId })),
          },
          data: LIBRE,
        });
      }
    } else {
      // Si la función se canceló, no hay nada que conservar: corresponde devolver el dinero
      if (entradas.some((e) => e.funcion.estado === "CANCELADA")) {
        throw new HttpError(409, "La función fue cancelada: el reembolso no se puede rechazar");
      }
      // Reprogramada: el cliente conserva su entrada para la nueva hora
      await tx.entrada.updateMany({ where: { id: { in: ids } }, data: { estado: "VALIDA" } });
    }
  });

  return cargar(id);
}
