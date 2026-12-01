import type { RequestHandler } from "express";
import * as servicio from "./auth.service";

export const registrar: RequestHandler = async (req, res) => {
  const resultado = await servicio.registrarCliente(req.body);
  res.status(201).json(resultado);
};

export const login: RequestHandler = async (req, res) => {
  const resultado = await servicio.iniciarSesion(req.body);
  res.json(resultado);
};

export const me: RequestHandler = async (req, res) => {
  const usuario = await servicio.obtenerPerfil(req.user!.id);
  res.json({ usuario });
};
