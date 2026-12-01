/** Rutas HTTP del modulo de consulta y resolucion de solicitudes; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { listar, resolver } from "./reembolsos.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const reembolsosRouter = Router();

reembolsosRouter.get("/", requireAuth, requireRol("ADMIN", "CLIENTE"), listar); // el cliente ve solo los suyos
reembolsosRouter.patch("/:id", requireAuth, requireRol("ADMIN"), resolver);
