/** Controladores HTTP del modulo de consulta y entrega de pedidos de dulceria; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { pedidosQuery, ventaIdParam } from "./dulceria.schemas";
import * as servicio from "./dulceria.service";

/** Atiende listarPedidos: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const listarPedidos: RequestHandler = async (req, res) => {
  const { estado, limit } = pedidosQuery.parse(req.query);
  res.json({ pedidos: await servicio.listarPedidos(estado, limit) });
};

/** Atiende entregar: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const entregar: RequestHandler = async (req, res) => {
  const { ventaId } = ventaIdParam.parse(req.params);
  res.json({ pedido: await servicio.entregarPedido(ventaId) });
};
