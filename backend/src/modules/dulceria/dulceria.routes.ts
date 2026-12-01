import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { entregar, listarPedidos } from "./dulceria.controller";

export const dulceriaRouter = Router();

dulceriaRouter.use(requireAuth, requireRol("DULCERO", "ADMIN"));
dulceriaRouter.get("/pedidos", listarPedidos);
dulceriaRouter.patch("/pedidos/:ventaId/entregar", entregar);
