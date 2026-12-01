import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar } from "./promociones.controller";

export const promocionesRouter = Router();

// Listar: cualquier usuario con sesión (cliente y taquillero ven las vigentes; el admin ve todas)
promocionesRouter.get("/", requireAuth, listar);
promocionesRouter.post("/", requireAuth, requireRol("ADMIN"), crear);
promocionesRouter.put("/:id", requireAuth, requireRol("ADMIN"), actualizar);
promocionesRouter.patch("/:id/estado", requireAuth, requireRol("ADMIN"), cambiarEstado);
