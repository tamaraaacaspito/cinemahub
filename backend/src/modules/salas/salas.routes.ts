import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, crear, listar } from "./salas.controller";

export const salasRouter = Router();

salasRouter.use(requireAuth, requireRol("ADMIN"));
salasRouter.get("/", listar);
salasRouter.post("/", crear);
salasRouter.put("/:id", actualizar);
salasRouter.patch("/:id/estado", cambiarEstado);
