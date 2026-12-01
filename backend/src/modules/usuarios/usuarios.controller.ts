import type { RequestHandler } from "express";
import { estadoGeneralBody, idParam } from "../../lib/schemas";
import { actualizarUsuarioBody, crearUsuarioBody, usuariosQuery } from "./usuarios.schemas";
import * as servicio from "./usuarios.service";

export const listar: RequestHandler = async (req, res) => {
  res.json({ usuarios: await servicio.listarUsuarios(usuariosQuery.parse(req.query)) });
};

export const crear: RequestHandler = async (req, res) => {
  const usuario = await servicio.crearUsuario(crearUsuarioBody.parse(req.body));
  res.status(201).json({ usuario });
};

export const actualizar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ usuario: await servicio.actualizarUsuario(id, actualizarUsuarioBody.parse(req.body), req.user!) });
};

export const cambiarEstado: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { estado } = estadoGeneralBody.parse(req.body);
  res.json({ usuario: await servicio.cambiarEstadoUsuario(id, estado, req.user!) });
};
