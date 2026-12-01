import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar } from "./usuarios.controller";

export const usuariosRouter = Router();

usuariosRouter.use(requireAuth, requireRol("ADMIN"));
usuariosRouter.get("/", listar);
usuariosRouter.post("/", crear);
usuariosRouter.put("/:id", actualizar);
usuariosRouter.patch("/:id/estado", cambiarEstado);
