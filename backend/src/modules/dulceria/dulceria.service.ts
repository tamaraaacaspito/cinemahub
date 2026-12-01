/** Reglas de negocio y operaciones de base de datos del modulo de consulta y entrega de pedidos de dulceria. */
import type { Prisma } from "@prisma/client";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";

const incluir = () =>
  ({
    comprobante: { select: { numero: true } },
    cliente: { select: { nombre: true } },
    productos: { include: { producto: { select: { nombre: true } } }, orderBy: { productoId: "asc" } },
    entradas: {
      take: 1,
      select: {
        funcion: {
          select: {
            horaInicio: true,
            pelicula: { select: { titulo: true } },
            sala: { select: { nombre: true } },
          },
        },
      },
    },
  }) satisfies Prisma.VentaInclude;

type VentaConPedido = Prisma.VentaGetPayload<{ include: ReturnType<typeof incluir> }>;

function presentar(v: VentaConPedido) {
  return {
    ventaId: v.id,
    comprobante: v.comprobante?.numero ?? null,
    fecha: v.fecha,
    cliente: v.cliente?.nombre ?? v.clienteNombre ?? null,
    funcion: v.entradas[0]?.funcion ?? null,
    estadoEntrega: v.productos.some((p) => p.estadoEntrega === "PENDIENTE") ? "PENDIENTE" : "ENTREGADO",
    productos: v.productos.map((p) => ({
      productoId: p.productoId,
      nombre: p.producto.nombre,
      cantidad: p.cantidad,
      estadoEntrega: p.estadoEntrega,
      entregadoEn: p.entregadoEn,
    })),
  };
}

// Pedidos de dulcería de ventas ya pagadas. Los pendientes salen del más antiguo al más nuevo.
export async function listarPedidos(estado: "PENDIENTE" | "ENTREGADO", limit: number) {
  const productos: Prisma.VentaProductoListRelationFilter =
    estado === "PENDIENTE" ? { some: { estadoEntrega: "PENDIENTE" } } : { some: {}, none: { estadoEntrega: "PENDIENTE" } };

  const ventas = await prisma.venta.findMany({
    where: { estado: "CONFIRMADA", productos },
    include: incluir(),
    orderBy: { fecha: estado === "PENDIENTE" ? "asc" : "desc" },
    take: limit,
  });
  return ventas.map(presentar);
}

// Botón «Entregar»: marca todos los productos del pedido de esa venta
export async function entregarPedido(ventaId: number) {
  const venta = await prisma.venta.findUnique({
    where: { id: ventaId },
    select: { estado: true, _count: { select: { productos: true } } },
  });
  if (!venta || venta._count.productos === 0) throw new HttpError(404, "Pedido no encontrado");
  if (venta.estado !== "CONFIRMADA") throw new HttpError(409, "La venta aún no está pagada");

  const r = await prisma.ventaProducto.updateMany({
    where: { ventaId, estadoEntrega: "PENDIENTE" },
    data: { estadoEntrega: "ENTREGADO", entregadoEn: new Date() },
  });
  if (r.count === 0) throw new HttpError(409, "Este pedido ya fue entregado");

  const actualizado = await prisma.venta.findUniqueOrThrow({ where: { id: ventaId }, include: incluir() });
  return presentar(actualizado);
}
