import { Router } from "express";
import { authOpcional } from "../../middlewares/authOpcional";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { liberarReserva, mapaAsientos, miReserva, reservar } from "./reservas.controller";

// Se monta en /funciones, junto al router de funciones (rutas distintas, sin choque)
export const reservasRouter = Router();
const comprador = [requireAuth, requireRol("CLIENTE", "TAQUILLERO", "ADMIN")];

reservasRouter.get("/:id/asientos", authOpcional, mapaAsientos);
reservasRouter.post("/:id/reservas", ...comprador, reservar);
reservasRouter.get("/:id/reservas/mia", ...comprador, miReserva);
reservasRouter.delete("/:id/reservas", ...comprador, liberarReserva);
