/** Rutas HTTP del modulo de programacion y consulta de funciones; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { authOpcional } from "../../middlewares/authOpcional";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cancelar, crear, listar, obtener, reprogramar } from "./funciones.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const funcionesRouter = Router();
const soloAdmin = [requireAuth, requireRol("ADMIN")];

funcionesRouter.get("/", authOpcional, listar);
funcionesRouter.get("/:id", obtener);
funcionesRouter.post("/", ...soloAdmin, crear);
funcionesRouter.put("/:id", ...soloAdmin, actualizar);
funcionesRouter.post("/:id/cancelar", ...soloAdmin, cancelar);
funcionesRouter.post("/:id/reprogramar", ...soloAdmin, reprogramar);
