/** Controladores HTTP del modulo de registro, acceso y consulta de identidad; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import * as servicio from "./auth.service";

/** Recibe el cuerpo ya validado, registra la cuenta mediante el servicio y responde con estado HTTP 201. */
export const registrar: RequestHandler = async (req, res) => {
  const resultado = await servicio.registrarCliente(req.body);
  res.status(201).json(resultado);
};

/** Recibe las credenciales validadas, invoca el inicio de sesion y devuelve el token y perfil. */
export const login: RequestHandler = async (req, res) => {
  const resultado = await servicio.iniciarSesion(req.body);
  res.json(resultado);
};

/** Usa la identidad adjuntada por requireAuth para consultar y devolver el perfil actual. */
export const me: RequestHandler = async (req, res) => {
  const usuario = await servicio.obtenerPerfil(req.user!.id);
  res.json({ usuario });
};
