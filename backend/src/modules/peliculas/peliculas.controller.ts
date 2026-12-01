/** Controladores HTTP del modulo de catalogo y administracion de peliculas; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { peliculaBody, peliculasQuery } from "./peliculas.schemas";
import * as servicio from "./peliculas.service";

const esAdmin = (req: Parameters<RequestHandler>[0]) => req.user?.rol === "ADMIN";

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (req, res) => {
  const q = peliculasQuery.parse(req.query);
  res.json({ peliculas: await servicio.listarPeliculas(q, esAdmin(req)) });
};

/** Toma el identificador de ruta, consulta el servicio y devuelve el recurso solicitado. */
export const obtener: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ pelicula: await servicio.obtenerPelicula(id, esAdmin(req)) });
};

/** Pasa al servicio los datos validados del cuerpo y devuelve el recurso creado. */
export const crear: RequestHandler = async (req, res) => {
  const pelicula = await servicio.crearPelicula(peliculaBody.parse(req.body));
  res.status(201).json({ pelicula });
};

/** Combina el identificador de ruta con el cuerpo validado y devuelve el recurso actualizado. */
export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ pelicula: await servicio.actualizarPelicula(id, peliculaBody.parse(req.body)) });
};

/** Pasa el identificador y estado validado al servicio para cambiar el estado del recurso. */
export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ pelicula: await servicio.cambiarEstadoPelicula(id, estado) });
};
