/** Rutas HTTP del modulo de consulta y administracion de promociones; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar } from "./promociones.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const promocionesRouter = Router();

// Listar: cualquier usuario con sesión (cliente y taquillero ven las vigentes; el admin ve todas)
promocionesRouter.get("/", requireAuth, listar);
promocionesRouter.post("/", requireAuth, requireRol("ADMIN"), crear);
promocionesRouter.put("/:id", requireAuth, requireRol("ADMIN"), actualizar);
promocionesRouter.patch("/:id/estado", requireAuth, requireRol("ADMIN"), cambiarEstado);
