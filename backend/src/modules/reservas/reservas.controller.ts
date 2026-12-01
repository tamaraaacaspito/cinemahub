/** Controladores HTTP del modulo de seleccion temporal de asientos y administracion de reservas; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { idParam } from "../../lib/schemas";
import { reservaBody } from "./reservas.schemas";
import * as servicio from "./reservas.service";

/** Atiende mapaAsientos: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const mapaAsientos: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await servicio.obtenerMapa(id, req.user?.id));
};

/** Atiende reservar: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const reservar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const { asientos } = reservaBody.parse(req.body);
  const reserva = await servicio.reservar(id, req.user!.id, asientos);
  res.status(201).json({ reserva });
};

/** Atiende miReserva: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const miReserva: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ reserva: await servicio.obtenerMiReserva(id, req.user!.id) });
};

/** Atiende liberarReserva: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const liberarReserva: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const liberados = await servicio.liberarMiReserva(id, req.user!.id);
  res.json({ liberados });
};
