/** Reglas de negocio y operaciones de base de datos del modulo de creacion y seguimiento de ventas, pagos, entradas y comprobantes. */
import { randomBytes } from "node:crypto";
import type { Prisma, RolUsuario } from "@prisma/client";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";
import { reservaVigenteDelUsuario } from "../reservas/reservas.service";
import type { CrearVentaBody, PagoBody, VentasQuery } from "./ventas.schemas";

type Usuario = { id: number; rol: RolUsuario };

const VIGENTES = ["PROGRAMADA", "REPROGRAMADA"];
const LIBRE = { estado: "DISPONIBLE" as const, reservadoHasta: null, reservadoPorId: null, ventaId: null };

const aCentimos = (n: number | Prisma.Decimal) => Math.round(Number(n) * 100);
const deCentimos = (c: number) => c / 100;
const codigoEntrada = () => `CH-${randomBytes(6).toString("hex").toUpperCase()}`;
const numeroComprobante = (ventaId: number) => `B001-${String(ventaId).padStart(8, "0")}`;

// Se lanza dentro de la transacción de pago para revertirla cuando la reserva ya venció
class ReservaVencida extends Error {}

const seleccionFuncion = {
  id: true,
  estado: true,
  horaInicio: true,
  pelicula: { select: { id: true, titulo: true, posterUrl: true } },
  sala: { select: { id: true, nombre: true, formato: true } },
} satisfies Prisma.FuncionSelect;

const incluirVenta = () =>
  ({
    promocion: { select: { id: true, nombre: true } },
    comprobante: { select: { numero: true, fecha: true } },
    productos: { include: { producto: { select: { nombre: true } } }, orderBy: { productoId: "asc" } },
    asientosFuncion: {
      select: {
        reservadoHasta: true,
        asiento: { select: { fila: true, numero: true } },
        funcion: { select: seleccionFuncion },
      },
    },
    // Fuente de verdad de la función una vez vendida: sigue ahí aunque el asiento se libere por un reembolso
    entradas: { select: { funcion: { select: seleccionFuncion } }, take: 1 },
  }) satisfies Prisma.VentaInclude;

type VentaCompleta = Prisma.VentaGetPayload<{ include: ReturnType<typeof incluirVenta> }>;

function presentar(v: VentaCompleta) {
  const asientos = v.asientosFuncion
    .map((a) => `${a.asiento.fila}${a.asiento.numero}`)
    .sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  const reservas = v.asientosFuncion.map((a) => a.reservadoHasta).filter((d): d is Date => !!d);

  return {
    id: v.id,
    estado: v.estado,
    fecha: v.fecha,
    metodoPago: v.metodoPago,
    subtotal: Number(v.subtotal),
    descuento: Number(v.descuento),
    total: Number(v.total),
    cliente: { nombre: v.clienteNombre, documento: v.clienteDoc },
    promocion: v.promocion,
    comprobante: v.comprobante,
    funcion: v.entradas[0]?.funcion ?? v.asientosFuncion[0]?.funcion ?? null, // las rechazadas no tienen ninguna
    asientos,
    productos: v.productos.map((p) => ({
      productoId: p.productoId,
      nombre: p.producto.nombre,
      cantidad: p.cantidad,
      precioUnitario: Number(p.precioUnitario),
      subtotal: deCentimos(aCentimos(p.precioUnitario) * p.cantidad),
      estadoEntrega: p.estadoEntrega,
    })),
    // Mientras está PENDIENTE: hasta cuándo se mantienen reservados los asientos
    expiraReservaEn:
      v.estado === "PENDIENTE" && reservas.length ? new Date(Math.min(...reservas.map((d) => d.getTime()))) : null,
  };
}

const puedeVer = (u: Usuario, v: { vendedorId: number | null; clienteId: number | null }) =>
  u.rol === "ADMIN" || v.vendedorId === u.id || v.clienteId === u.id;

async function cargarVenta(id: number, u: Usuario) {
  const v = await prisma.venta.findUnique({ where: { id }, include: incluirVenta() });
  // 404 (y no 403) para no revelar qué ventas existen
  if (!v || !puedeVer(u, v)) throw new HttpError(404, "Venta no encontrada");
  return v;
}

/** Carga una venta, verifica que el actor pueda verla y convierte los importes y relaciones al formato de respuesta. */
export async function obtenerVenta(id: number, u: Usuario) {
  return presentar(await cargarVenta(id, u));
}

/** Lista las ventas visibles para el rol y usuario, aplica filtros y limite, y transforma cada resultado para la API. */
export async function listarVentas(u: Usuario, q: VentasQuery) {
  const propias: Prisma.VentaWhereInput =
    u.rol === "ADMIN" ? {} : u.rol === "TAQUILLERO" ? { vendedorId: u.id } : { clienteId: u.id };

  const ventas = await prisma.venta.findMany({
    where: { ...propias, ...(q.estado ? { estado: q.estado } : {}) },
    include: incluirVenta(),
    orderBy: { fecha: "desc" },
    take: q.limit,
  });
  return ventas.map(presentar);
}

// ---------- Armar la venta desde la reserva (estado PENDIENTE) ----------
export async function crearVenta(u: Usuario, d: CrearVentaBody) {
  const esPersonal = u.rol !== "CLIENTE"; // TAQUILLERO / ADMIN venden en mostrador

  const ventaId = await prisma.$transaction(async (tx) => {
    const ahora = new Date();

    const funcion = await tx.funcion.findUnique({
      where: { id: d.funcionId },
      select: { id: true, estado: true, horaInicio: true, precio: true },
    });
    if (!funcion) throw new HttpError(404, "Función no encontrada");
    if (!VIGENTES.includes(funcion.estado)) throw new HttpError(409, `La función está ${funcion.estado.toLowerCase()}`);
    if (funcion.horaInicio <= ahora) throw new HttpError(409, "La función ya comenzó");

    // Si el usuario volvió atrás en el resumen, descartamos su carrito pendiente anterior (nunca se pagó)
    const abandonadas = await tx.venta.findMany({
      where: {
        estado: "PENDIENTE",
        ...(esPersonal ? { vendedorId: u.id } : { clienteId: u.id }),
        asientosFuncion: { some: { funcionId: funcion.id } },
      },
      select: { id: true },
    });
    if (abandonadas.length) {
      const ids = abandonadas.map((v) => v.id);
      await tx.asientoFuncion.updateMany({ where: { ventaId: { in: ids } }, data: { ventaId: null } });
      await tx.ventaProducto.deleteMany({ where: { ventaId: { in: ids } } });
      await tx.venta.deleteMany({ where: { id: { in: ids } } });
    }

    // Debe haber una reserva vigente de este usuario (Fase 3)
    const asientos = await reservaVigenteDelUsuario(tx, funcion.id, u.id);
    if (asientos.length === 0) {
      throw new HttpError(409, "No tienes asientos reservados vigentes en esta función. Elige tus asientos de nuevo");
    }

    // Productos de dulcería: se valida existencia y stock ahora, y se descuenta al confirmar el pago (RN-08)
    const pedidos = new Map<number, number>();
    for (const p of d.productos) pedidos.set(p.productoId, (pedidos.get(p.productoId) ?? 0) + p.cantidad);

    const productos = pedidos.size
      ? await tx.producto.findMany({ where: { id: { in: [...pedidos.keys()] } } })
      : [];
    if (productos.length !== pedidos.size) throw new HttpError(400, "Algún producto no existe");

    const lineas = productos.map((p) => {
      const cantidad = pedidos.get(p.id)!;
      if (p.estado !== "ACTIVO") throw new HttpError(400, `El producto «${p.nombre}» no está disponible`);
      if (p.stock < cantidad) {
        throw new HttpError(409, `Stock insuficiente de «${p.nombre}»`, { productoId: p.id, disponible: p.stock });
      }
      return { productoId: p.id, cantidad, precioUnitario: p.precio };
    });

    // Importes en céntimos para no arrastrar errores de decimales
    const entradasC = aCentimos(funcion.precio) * asientos.length;
    const productosC = lineas.reduce((s, l) => s + aCentimos(l.precioUnitario) * l.cantidad, 0);
    const subtotalC = entradasC + productosC;

    let descuentoC = 0;
    if (d.promocionId) {
      const promo = await tx.promocion.findUnique({ where: { id: d.promocionId } });
      if (!promo || promo.estado !== "ACTIVO" || promo.vigenteDesde > ahora || promo.vigenteHasta < ahora) {
        throw new HttpError(400, "La promoción no existe o no está vigente");
      }
      descuentoC =
        promo.tipo === "PORCENTAJE"
          ? Math.round((subtotalC * Math.min(Number(promo.valor), 100)) / 100)
          : Math.min(aCentimos(promo.valor), subtotalC);
    }

    const venta = await tx.venta.create({
      data: {
        ...(esPersonal ? { vendedorId: u.id } : { clienteId: u.id }),
        clienteNombre: esPersonal ? d.clienteNombre : undefined,
        clienteDoc: esPersonal ? d.clienteDoc : undefined,
        subtotal: deCentimos(subtotalC),
        descuento: deCentimos(descuentoC),
        total: deCentimos(subtotalC - descuentoC),
        promocionId: d.promocionId,
        estado: "PENDIENTE",
        productos: { create: lineas },
      },
    });

    // Los asientos siguen RESERVADOS (con su plazo); solo los enlazamos a la venta
    await tx.asientoFuncion.updateMany({ where: { id: { in: asientos.map((a) => a.id) } }, data: { ventaId: venta.id } });
    return venta.id;
  });

  return obtenerVenta(ventaId, u);
}

// ---------- Pago ----------
// RN-11: pago rechazado => la venta se rechaza y los asientos se liberan en el acto
async function rechazarVenta(ventaId: number, metodo: PagoBody["metodo"]) {
  await prisma.$transaction(async (tx) => {
    const r = await tx.venta.updateMany({
      where: { id: ventaId, estado: "PENDIENTE" },
      data: { estado: "RECHAZADA", metodoPago: metodo },
    });
    if (r.count > 0) await tx.asientoFuncion.updateMany({ where: { ventaId }, data: LIBRE });
  });
}

/** Comprueba acceso y estado, y procesa el pago en una transaccion que confirma asientos, descuenta stock, crea entradas y genera comprobante; si la reserva vencio, revierte el pago. */
export async function pagarVenta(u: Usuario, ventaId: number, { metodo, resultado }: PagoBody) {
  const venta = await prisma.venta.findUnique({
    where: { id: ventaId },
    select: { id: true, estado: true, vendedorId: true, clienteId: true },
  });
  if (!venta || !puedeVer(u, venta)) throw new HttpError(404, "Venta no encontrada");
  if (venta.estado !== "PENDIENTE") throw new HttpError(409, `La venta ya está ${venta.estado.toLowerCase()}`);
  // El efectivo solo existe en el mostrador
  if (metodo === "EFECTIVO" && u.rol === "CLIENTE") {
    throw new HttpError(400, "El pago en efectivo solo se registra en taquilla");
  }

  if (resultado === "RECHAZADO") {
    await rechazarVenta(ventaId, metodo);
    return obtenerVenta(ventaId, u);
  }

  const reservador = venta.vendedorId ?? venta.clienteId!; // quien armó la venta es quien reservó

  try {
    // RN-08 / RN-10: todo en UNA transacción; si algo falla no queda nada a medias
    await prisma.$transaction(async (tx) => {
      // 1. Solo una confirmación por venta (evita doble clic / reintentos)
      const c = await tx.venta.updateMany({
        where: { id: ventaId, estado: "PENDIENTE" },
        data: { estado: "CONFIRMADA", metodoPago: metodo },
      });
      if (c.count === 0) throw new HttpError(409, "La venta ya fue procesada");

      // 2. Asientos RESERVADO -> VENDIDO, solo si la reserva sigue vigente y es de quien arma la venta
      const total = await tx.asientoFuncion.count({ where: { ventaId } });
      const vendidos = await tx.asientoFuncion.updateMany({
        where: { ventaId, estado: "RESERVADO", reservadoPorId: reservador, reservadoHasta: { gt: new Date() } },
        data: { estado: "VENDIDO", reservadoHasta: null, reservadoPorId: null },
      });
      if (total === 0 || vendidos.count !== total) throw new ReservaVencida();

      // 3. Stock de dulcería (RN-08). Orden fijo por id para evitar bloqueos cruzados entre ventas.
      const lineas = await tx.ventaProducto.findMany({
        where: { ventaId },
        include: { producto: { select: { nombre: true } } },
        orderBy: { productoId: "asc" },
      });
      for (const l of lineas) {
        const s = await tx.producto.updateMany({
          where: { id: l.productoId, stock: { gte: l.cantidad } },
          data: { stock: { decrement: l.cantidad } },
        });
        if (s.count === 0) {
          throw new HttpError(409, `Stock insuficiente de «${l.producto.nombre}»`, { productoId: l.productoId });
        }
      }

      // 4. Una entrada por asiento, con código único
      const filas = await tx.asientoFuncion.findMany({
        where: { ventaId },
        select: { funcionId: true, asientoId: true },
      });
      await tx.entrada.createMany({
        data: filas.map((f) => ({ ventaId, funcionId: f.funcionId, asientoId: f.asientoId, codigo: codigoEntrada() })),
      });

      // 5. Comprobante
      const v = await tx.venta.findUniqueOrThrow({ where: { id: ventaId }, select: { total: true } });
      await tx.comprobante.create({ data: { ventaId, numero: numeroComprobante(ventaId), total: v.total } });
    });
  } catch (e) {
    if (e instanceof ReservaVencida) {
      await rechazarVenta(ventaId, metodo);
      throw new HttpError(409, "Tu reserva venció antes de completar el pago. Elige los asientos de nuevo");
    }
    throw e;
  }

  return obtenerVenta(ventaId, u);
}

// ---------- Entradas y comprobante ----------
export async function obtenerEntradas(u: Usuario, ventaId: number) {
  const v = await cargarVenta(ventaId, u);
  if (v.estado !== "CONFIRMADA") throw new HttpError(409, "La venta aún no está confirmada");

  const entradas = await prisma.entrada.findMany({
    where: { ventaId },
    select: {
      id: true,
      codigo: true,
      estado: true,
      asiento: { select: { fila: true, numero: true } },
      funcion: {
        select: {
          id: true,
          estado: true,
          horaInicio: true,
          pelicula: { select: { id: true, titulo: true, posterUrl: true } },
          sala: { select: { id: true, nombre: true, formato: true } },
        },
      },
    },
    orderBy: [{ asiento: { fila: "asc" } }, { asiento: { numero: "asc" } }],
  });

  return entradas.map(({ asiento, ...e }) => ({ ...e, asiento: `${asiento.fila}${asiento.numero}` }));
}

/** Devuelve el comprobante y el detalle economico de una venta confirmada accesible para el usuario. */
export async function obtenerComprobante(u: Usuario, ventaId: number) {
  const v = await cargarVenta(ventaId, u);
  if (v.estado !== "CONFIRMADA" || !v.comprobante) throw new HttpError(409, "La venta aún no tiene comprobante");

  const venta = presentar(v);
  const precioEntrada = venta.funcion
    ? (await prisma.funcion.findUniqueOrThrow({ where: { id: venta.funcion.id }, select: { precio: true } })).precio
    : null;

  return {
    comprobante: venta.comprobante,
    metodoPago: venta.metodoPago,
    cliente: venta.cliente,
    funcion: venta.funcion,
    entradas: precioEntrada
      ? {
          asientos: venta.asientos,
          precioUnitario: Number(precioEntrada),
          subtotal: deCentimos(aCentimos(precioEntrada) * venta.asientos.length),
        }
      : null,
    productos: venta.productos,
    promocion: venta.promocion,
    subtotal: venta.subtotal,
    descuento: venta.descuento,
    total: venta.total,
  };
}
