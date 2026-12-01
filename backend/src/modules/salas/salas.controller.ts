import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { actualizarSalaBody, crearSalaBody } from "./salas.schemas";
import * as servicio from "./salas.service";

export const listar: RequestHandler = async (_req, res) => {
  res.json({ salas: await servicio.listarSalas() });
};

export const crear: RequestHandler = async (req, res) => {
  const sala = await servicio.crearSala(crearSalaBody.parse(req.body));
  res.status(201).json({ sala });
};

export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ sala: await servicio.actualizarSala(id, actualizarSalaBody.parse(req.body)) });
};

export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ sala: await servicio.cambiarEstadoSala(id, estado) });
};
