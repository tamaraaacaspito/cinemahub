import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { listar, resolver } from "./reembolsos.controller";

export const reembolsosRouter = Router();

reembolsosRouter.get("/", requireAuth, requireRol("ADMIN", "CLIENTE"), listar); // el cliente ve solo los suyos
reembolsosRouter.patch("/:id", requireAuth, requireRol("ADMIN"), resolver);
