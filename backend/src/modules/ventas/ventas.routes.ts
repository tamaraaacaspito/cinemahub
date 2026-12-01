/** Rutas HTTP del modulo de creacion y seguimiento de ventas, pagos, entradas y comprobantes; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { comprobante, crear, entradas, listar, obtener, pagar } from "./ventas.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const ventasRouter = Router();

ventasRouter.use(requireAuth, requireRol("CLIENTE", "TAQUILLERO", "ADMIN"));
ventasRouter.get("/", listar);
ventasRouter.post("/", crear);
ventasRouter.get("/:id", obtener);
ventasRouter.post("/:id/pago", pagar);
ventasRouter.get("/:id/entradas", entradas);
ventasRouter.get("/:id/comprobante", comprobante);
