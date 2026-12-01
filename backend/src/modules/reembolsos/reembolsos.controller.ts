import type { RequestHandler } from "express";
import { idParam } from "../../lib/schemas";
import { reembolsosQuery, resolverBody } from "./reembolsos.schemas";
import * as servicio from "./reembolsos.service";

export const listar: RequestHandler = async (req, res) => {
  res.json({ reembolsos: await servicio.listarReembolsos(req.user!, reembolsosQuery.parse(req.query)) });
};

export const resolver: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = resolverBody.parse(req.body);
  res.json({ reembolso: await servicio.resolverReembolso(id, estado) });
};
