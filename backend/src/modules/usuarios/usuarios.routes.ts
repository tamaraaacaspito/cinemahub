/** Rutas HTTP del modulo de administracion de cuentas, roles y estados; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar } from "./usuarios.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const usuariosRouter = Router();

usuariosRouter.use(requireAuth, requireRol("ADMIN"));
usuariosRouter.get("/", listar);
usuariosRouter.post("/", crear);
usuariosRouter.put("/:id", actualizar);
usuariosRouter.patch("/:id/estado", cambiarEstado);
