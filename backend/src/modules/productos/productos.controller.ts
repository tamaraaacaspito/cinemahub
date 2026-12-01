import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { actualizarProductoBody, crearProductoBody, productosQuery, stockBody } from "./productos.schemas";
import * as servicio from "./productos.service";

const esPersonal = (rol?: string) => rol === "ADMIN" || rol === "DULCERO";

export const listar: RequestHandler = async (req, res) => {
  const q = productosQuery.parse(req.query);
  res.json({ productos: await servicio.listarProductos(q, esPersonal(req.user?.rol)) });
};

export const crear: RequestHandler = async (req, res) => {
  const producto = await servicio.crearProducto(crearProductoBody.parse(req.body));
  res.status(201).json({ producto });
};

export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ producto: await servicio.actualizarProducto(id, actualizarProductoBody.parse(req.body)) });
};

export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ producto: await servicio.cambiarEstadoProducto(id, estado) });
};

export const cambiarStock: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ producto: await servicio.cambiarStock(id, stockBody.parse(req.body)) });
};
