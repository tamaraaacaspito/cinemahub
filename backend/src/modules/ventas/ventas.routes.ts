import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { comprobante, crear, entradas, listar, obtener, pagar } from "./ventas.controller";

export const ventasRouter = Router();

ventasRouter.use(requireAuth, requireRol("CLIENTE", "TAQUILLERO", "ADMIN"));
ventasRouter.get("/", listar);
ventasRouter.post("/", crear);
ventasRouter.get("/:id", obtener);
ventasRouter.post("/:id/pago", pagar);
ventasRouter.get("/:id/entradas", entradas);
ventasRouter.get("/:id/comprobante", comprobante);
