/** Rutas HTTP del modulo de catalogo y administracion de productos; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { authOpcional } from "../../middlewares/authOpcional";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { actualizar, cambiarEstado, cambiarStock, crear, listar } from "./productos.controller";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const productosRouter = Router();

productosRouter.get("/", authOpcional, listar);
productosRouter.post("/", requireAuth, requireRol("ADMIN"), crear);
productosRouter.put("/:id", requireAuth, requireRol("ADMIN"), actualizar);
productosRouter.patch("/:id/estado", requireAuth, requireRol("ADMIN"), cambiarEstado);
productosRouter.patch("/:id/stock", requireAuth, requireRol("ADMIN", "DULCERO"), cambiarStock);
