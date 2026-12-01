/** Reglas de negocio y operaciones de base de datos del modulo de catalogo y administracion de productos. */
import type { EstadoGeneral, Prisma } from "@prisma/client";
import type { z } from "zod";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";
import type { actualizarProductoBody, crearProductoBody, productosQuery, stockBody } from "./productos.schemas";

const UMBRAL_STOCK_BAJO = 10;

type Producto = Prisma.ProductoGetPayload<object>;

// Público: lo necesario para vender. Personal (ADMIN/DULCERO): además stock, estado y alerta.
function presentar(p: Producto, personal: boolean) {
  const base = {
    id: p.id,
    nombre: p.nombre,
    categoria: p.categoria,
    precio: Number(p.precio),
    disponible: p.estado === "ACTIVO" && p.stock > 0,
  };
  return personal ? { ...base, stock: p.stock, estado: p.estado, stockBajo: p.stock <= UMBRAL_STOCK_BAJO } : base;
}

/** Consulta productos segun filtros; la respuesta incluye datos de inventario cuando consulta personal autorizado. */
export async function listarProductos(q: z.infer<typeof productosQuery>, personal: boolean) {
  const where: Prisma.ProductoWhereInput = {};
  if (!personal || !q.estado) where.estado = "ACTIVO";
  else if (q.estado !== "TODOS") where.estado = q.estado;
  if (q.categoria) where.categoria = { equals: q.categoria, mode: "insensitive" };
  if (personal && q.stockBajo === "true") where.stock = { lte: UMBRAL_STOCK_BAJO };

  const productos = await prisma.producto.findMany({ where, orderBy: [{ categoria: "asc" }, { nombre: "asc" }] });
  return productos.map((p) => presentar(p, personal));
}

/** Valida y guarda un producto nuevo en el catalogo. */
export async function crearProducto(d: z.infer<typeof crearProductoBody>) {
  return presentar(await prisma.producto.create({ data: d }), true);
}

/** Comprueba la existencia del producto y guarda los campos editables. */
export async function actualizarProducto(id: number, d: z.infer<typeof actualizarProductoBody>) {
  const existe = await prisma.producto.findUnique({ where: { id }, select: { id: true } });
  if (!existe) throw new HttpError(404, "Producto no encontrado");
  // Las ventas ya hechas conservan el precio con el que se vendieron (precioUnitario)
  return presentar(await prisma.producto.update({ where: { id }, data: d }), true);
}

// RN-16: los productos no se borran, se desactivan
export async function cambiarEstadoProducto(id: number, estado: EstadoGeneral) {
  const existe = await prisma.producto.findUnique({ where: { id }, select: { id: true } });
  if (!existe) throw new HttpError(404, "Producto no encontrado");
  return presentar(await prisma.producto.update({ where: { id }, data: { estado } }), true);
}

/** Ajusta el inventario y evita que una salida deje el stock por debajo de cero. */
export async function cambiarStock(id: number, d: z.infer<typeof stockBody>) {
  const existe = await prisma.producto.findUnique({ where: { id }, select: { id: true } });
  if (!existe) throw new HttpError(404, "Producto no encontrado");

  if (d.stock !== undefined) {
    return presentar(await prisma.producto.update({ where: { id }, data: { stock: d.stock } }), true);
  }

  // Ajuste atómico: nunca deja el stock en negativo, aunque haya ventas confirmándose a la vez (RN-08)
  const ajuste = d.ajuste!;
  const r = await prisma.producto.updateMany({
    where: { id, ...(ajuste < 0 ? { stock: { gte: -ajuste } } : {}) },
    data: { stock: { increment: ajuste } },
  });
  if (r.count === 0) throw new HttpError(409, "El stock no puede quedar negativo");
  return presentar(await prisma.producto.findUniqueOrThrow({ where: { id } }), true);
}
