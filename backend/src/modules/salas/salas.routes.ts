/** Rutas HTTP del modulo de administracion de salas y generacion de asientos; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar } from "./salas.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const salasRouter = Router();

salasRouter.use(requireAuth, requireRol("ADMIN"));
salasRouter.get("/", listar);
salasRouter.post("/", crear);
salasRouter.put("/:id", actualizar);
salasRouter.patch("/:id/estado", cambiarEstado);
