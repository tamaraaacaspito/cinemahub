import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { promocionBody, promocionesQuery } from "./promociones.schemas";
import * as servicio from "./promociones.service";

export const listar: RequestHandler = async (req, res) => {
  const { estado } = promocionesQuery.parse(req.query);
  res.json({ promociones: await servicio.listarPromociones(req.user!.rol === "ADMIN", estado) });
};

export const crear: RequestHandler = async (req, res) => {
  const promocion = await servicio.crearPromocion(promocionBody.parse(req.body));
  res.status(201).json({ promocion });
};

export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ promocion: await servicio.actualizarPromocion(id, promocionBody.parse(req.body)) });
};

export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ promocion: await servicio.cambiarEstadoPromocion(id, estado) });
};
