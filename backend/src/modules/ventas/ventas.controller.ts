import type { RequestHandler } from "express";
import { idParam } from "../../lib/schemas";
import { crearVentaBody, pagoBody, ventasQuery } from "./ventas.schemas";
import * as servicio from "./ventas.service";

export const crear: RequestHandler = async (req, res) => {
  const venta = await servicio.crearVenta(req.user!, crearVentaBody.parse(req.body));
  res.status(201).json({ venta });
};

export const pagar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const venta = await servicio.pagarVenta(req.user!, id, pagoBody.parse(req.body));
  res.json({ venta });
};

export const listar: RequestHandler = async (req, res) => {
  res.json({ ventas: await servicio.listarVentas(req.user!, ventasQuery.parse(req.query)) });
};

export const obtener: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ venta: await servicio.obtenerVenta(id, req.user!) });
};

export const entradas: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ entradas: await servicio.obtenerEntradas(req.user!, id) });
};

export const comprobante: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await servicio.obtenerComprobante(req.user!, id));
};
