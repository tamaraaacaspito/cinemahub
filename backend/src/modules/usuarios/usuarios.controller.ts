/** Controladores HTTP del modulo de administracion de cuentas, roles y estados; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { actualizarUsuarioBody, crearUsuarioBody, usuariosQuery } from "./usuarios.schemas";
import * as servicio from "./usuarios.service";

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (req, res) => {
  res.json({ usuarios: await servicio.listarUsuarios(usuariosQuery.parse(req.query)) });
};

/** Pasa al servicio los datos validados del cuerpo y devuelve el recurso creado. */
export const crear: RequestHandler = async (req, res) => {
  const usuario = await servicio.crearUsuario(crearUsuarioBody.parse(req.body));
  res.status(201).json({ usuario });
};

/** Combina el identificador de ruta con el cuerpo validado y devuelve el recurso actualizado. */
export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ usuario: await servicio.actualizarUsuario(id, actualizarUsuarioBody.parse(req.body), req.user!) });
};

/** Pasa el identificador y estado validado al servicio para cambiar el estado del recurso. */
export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ usuario: await servicio.cambiarEstadoUsuario(id, estado, req.user!) });
};
