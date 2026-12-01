import type { RequestHandler } from "express";
import { pedidosQuery, ventaIdParam } from "./dulceria.schemas";
import * as servicio from "./dulceria.service";

export const listarPedidos: RequestHandler = async (req, res) => {
  const { estado, limit } = pedidosQuery.parse(req.query);
  res.json({ pedidos: await servicio.listarPedidos(estado, limit) });
};

export const entregar: RequestHandler = async (req, res) => {
  const { ventaId } = ventaIdParam.parse(req.params);
  res.json({ pedido: await servicio.entregarPedido(ventaId) });
};
