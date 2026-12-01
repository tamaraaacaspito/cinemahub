/** Controladores HTTP del modulo de programacion y consulta de funciones; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { idParam } from "../../lib/schemas";
import {
  actualizarFuncionBody,
  crearFuncionBody,
  funcionesQuery,
  reprogramarBody,
} from "./funciones.schemas";
import * as servicio from "./funciones.service";

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (req, res) => {
  const q = funcionesQuery.parse(req.query);
  res.json({ funciones: await servicio.listarFunciones(q, req.user?.rol === "ADMIN") });
};

/** Toma el identificador de ruta, consulta el servicio y devuelve el recurso solicitado. */
export const obtener: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ funcion: await servicio.obtenerFuncion(id) });
};

/** Pasa al servicio los datos validados del cuerpo y devuelve el recurso creado. */
export const crear: RequestHandler = async (req, res) => {
  const funcion = await servicio.crearFuncion(crearFuncionBody.parse(req.body));
  res.status(201).json({ funcion });
};

/** Combina el identificador de ruta con el cuerpo validado y devuelve el recurso actualizado. */
export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ funcion: await servicio.actualizarFuncion(id, actualizarFuncionBody.parse(req.body)) });
};

/** Atiende cancelar: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const cancelar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await servicio.cancelarFuncion(id));
};

/** Atiende reprogramar: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const reprogramar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { horaInicio } = reprogramarBody.parse(req.body);
  res.json(await servicio.reprogramarFuncion(id, horaInicio));
};
