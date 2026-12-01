/** Controladores HTTP del modulo de consulta y administracion de promociones; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { promocionBody, promocionesQuery } from "./promociones.schemas";
import * as servicio from "./promociones.service";

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (req, res) => {
  const { estado } = promocionesQuery.parse(req.query);
  res.json({ promociones: await servicio.listarPromociones(req.user!.rol === "ADMIN", estado) });
};

/** Pasa al servicio los datos validados del cuerpo y devuelve el recurso creado. */
export const crear: RequestHandler = async (req, res) => {
  const promocion = await servicio.crearPromocion(promocionBody.parse(req.body));
  res.status(201).json({ promocion });
};

/** Combina el identificador de ruta con el cuerpo validado y devuelve el recurso actualizado. */
export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ promocion: await servicio.actualizarPromocion(id, promocionBody.parse(req.body)) });
};

/** Pasa el identificador y estado validado al servicio para cambiar el estado del recurso. */
export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ promocion: await servicio.cambiarEstadoPromocion(id, estado) });
};
