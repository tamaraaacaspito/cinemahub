/** Controladores HTTP del modulo de creacion y seguimiento de ventas, pagos, entradas y comprobantes; conectan la solicitud con los servicios y la respuesta. */
import type { RequestHandler } from "express";
import { idParam } from "../../lib/schemas";
import { crearVentaBody, pagoBody, ventasQuery } from "./ventas.schemas";
import * as servicio from "./ventas.service";

/** Pasa al servicio los datos validados del cuerpo y devuelve el recurso creado. */
export const crear: RequestHandler = async (req, res) => {
  const venta = await servicio.crearVenta(req.user!, crearVentaBody.parse(req.body));
  res.status(201).json({ venta });
};

/** Atiende pagar: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const pagar: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  const venta = await servicio.pagarVenta(req.user!, id, pagoBody.parse(req.body));
  res.json({ venta });
};

/** Lee los parametros de consulta, llama al servicio y devuelve la coleccion resultante. */
export const listar: RequestHandler = async (req, res) => {
  res.json({ ventas: await servicio.listarVentas(req.user!, ventasQuery.parse(req.query)) });
};

/** Toma el identificador de ruta, consulta el servicio y devuelve el recurso solicitado. */
export const obtener: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ venta: await servicio.obtenerVenta(id, req.user!) });
};

/** Atiende entradas: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const entradas: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json({ entradas: await servicio.obtenerEntradas(req.user!, id) });
};

/** Atiende comprobante: toma la solicitud validada, llama al servicio del modulo y serializa la respuesta HTTP. */
export const comprobante: RequestHandler = async (req, res) => {
  const { id } = idParam.parse(req.params);
  res.json(await servicio.obtenerComprobante(req.user!, id));
};
