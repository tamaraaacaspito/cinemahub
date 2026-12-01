import { Router } from "express";
import { authOpcional } from "../../middlewares/authOpcional";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar, obtener } from "./peliculas.controller";

export const peliculasRouter = Router();
const soloAdmin = [requireAuth, requireRol("ADMIN")];

peliculasRouter.get("/", authOpcional, listar);
peliculasRouter.get("/:id", authOpcional, obtener);
peliculasRouter.post("/", ...soloAdmin, crear);
peliculasRouter.put("/:id", ...soloAdmin, actualizar);
peliculasRouter.patch("/:id/estado", ...soloAdmin, cambiarEstado);
