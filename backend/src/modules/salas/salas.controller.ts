/** Controladores HTTP del modulo de administracion de salas y generacion de asientos; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { actualizarSalaBody, crearSalaBody } from "./salas.schemas";
import * as servicio from "./salas.service";

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (_req, res) => {
  res.json({ salas: await servicio.listarSalas() });
};

/** Pasa al servicio los datos validados del cuerpo y devuelve el recurso creado. */
export const crear: RequestHandler = async (req, res) => {
  const sala = await servicio.crearSala(crearSalaBody.parse(req.body));
  res.status(201).json({ sala });
};

/** Combina el identificador de ruta con el cuerpo validado y devuelve el recurso actualizado. */
export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ sala: await servicio.actualizarSala(id, actualizarSalaBody.parse(req.body)) });
};

/** Pasa el identificador y estado validado al servicio para cambiar el estado del recurso. */
export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ sala: await servicio.cambiarEstadoSala(id, estado) });
};
