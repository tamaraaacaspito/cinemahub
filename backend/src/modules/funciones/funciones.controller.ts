import type { RequestHandler } from "express";
import { idParam } from "../../lib/schemas";
import {
  actualizarFuncionBody,
  crearFuncionBody,
  funcionesQuery,
  reprogramarBody,
} from "./funciones.schemas";
import * as servicio from "./funciones.service";

export const listar: RequestHandler = async (req, res) => {
  const q = funcionesQuery.parse(req.query);
  res.json({ funciones: await servicio.listarFunciones(q, req.user?.rol === "ADMIN") });
};

export const obtener: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ funcion: await servicio.obtenerFuncion(id) });
};

export const crear: RequestHandler = async (req, res) => {
  const funcion = await servicio.crearFuncion(crearFuncionBody.parse(req.body));
  res.status(201).json({ funcion });
};

export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ funcion: await servicio.actualizarFuncion(id, actualizarFuncionBody.parse(req.body)) });
};

export const cancelar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await servicio.cancelarFuncion(id));
};

export const reprogramar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { horaInicio } = reprogramarBody.parse(req.body);
  res.json(await servicio.reprogramarFuncion(id, horaInicio));
};
