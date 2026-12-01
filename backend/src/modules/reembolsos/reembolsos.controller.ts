/** Controladores HTTP del modulo de consulta y resolucion de solicitudes; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { idParam } from "../../lib/schemas";
import { reembolsosQuery, resolverBody } from "./reembolsos.schemas";
import * as servicio from "./reembolsos.service";

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (req, res) => {
  res.json({ reembolsos: await servicio.listarReembolsos(req.user!, reembolsosQuery.parse(req.query)) });
};

/** Atiende resolver: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const resolver: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = resolverBody.parse(req.body);
  res.json({ reembolso: await servicio.resolverReembolso(id, estado) });
};
