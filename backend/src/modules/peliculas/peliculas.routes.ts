/** Rutas HTTP del modulo de catalogo y administracion de peliculas; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { authOpcional } from "../../middlewares/authOpcional";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar, obtener } from "./peliculas.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const peliculasRouter = Router();
const soloAdmin = [requireAuth, requireRol("ADMIN")];

peliculasRouter.get("/", authOpcional, listar);
peliculasRouter.get("/:id", authOpcional, obtener);
peliculasRouter.post("/", ...soloAdmin, crear);
peliculasRouter.put("/:id", ...soloAdmin, actualizar);
peliculasRouter.patch("/:id/estado", ...soloAdmin, cambiarEstado);
