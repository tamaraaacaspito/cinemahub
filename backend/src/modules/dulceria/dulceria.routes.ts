/** Rutas HTTP del modulo de consulta y entrega de pedidos de dulceria; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { entregar, listarPedidos } from "./dulceria.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const dulceriaRouter = Router();

dulceriaRouter.use(requireAuth, requireRol("DULCERO", "ADMIN"));
dulceriaRouter.get("/pedidos", listarPedidos);
dulceriaRouter.patch("/pedidos/:ventaId/entregar", entregar);
