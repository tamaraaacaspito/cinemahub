/** Controladores HTTP del modulo de catalogo y administracion de productos; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { actualizarProductoBody, crearProductoBody, productosQuery, stockBody } from "./productos.schemas";
import * as servicio from "./productos.service";

const esPersonal = (rol?: string) => rol === "ADMIN" || rol === "DULCERO";

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (req, res) => {
  const q = productosQuery.parse(req.query);
  res.json({ productos: await servicio.listarProductos(q, esPersonal(req.user?.rol)) });
};

/** Pasa al servicio los datos validados del cuerpo y devuelve el recurso creado. */
export const crear: RequestHandler = async (req, res) => {
  const producto = await servicio.crearProducto(crearProductoBody.parse(req.body));
  res.status(201).json({ producto });
};

/** Combina el identificador de ruta con el cuerpo validado y devuelve el recurso actualizado. */
export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ producto: await servicio.actualizarProducto(id, actualizarProductoBody.parse(req.body)) });
};

/** Pasa el identificador y estado validado al servicio para cambiar el estado del recurso. */
export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ producto: await servicio.cambiarEstadoProducto(id, estado) });
};

/** Atiende cambiarStock: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const cambiarStock: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ producto: await servicio.cambiarStock(id, stockBody.parse(req.body)) });
};
