import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { peliculaBody, peliculasQuery } from "./peliculas.schemas";
import * as servicio from "./peliculas.service";

const esAdmin = (req: Parameters<RequestHandler>[0]) => req.user?.rol === "ADMIN";

export const listar: RequestHandler = async (req, res) => {
  const q = peliculasQuery.parse(req.query);
  res.json({ peliculas: await servicio.listarPeliculas(q, esAdmin(req)) });
};

export const obtener: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ pelicula: await servicio.obtenerPelicula(id, esAdmin(req)) });
};

export const crear: RequestHandler = async (req, res) => {
  const pelicula = await servicio.crearPelicula(peliculaBody.parse(req.body));
  res.status(201).json({ pelicula });
};

export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ pelicula: await servicio.actualizarPelicula(id, peliculaBody.parse(req.body)) });
};

export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ pelicula: await servicio.cambiarEstadoPelicula(id, estado) });
};
