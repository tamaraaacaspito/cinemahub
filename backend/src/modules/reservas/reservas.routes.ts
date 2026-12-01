/** Rutas HTTP del modulo de seleccion temporal de asientos y administracion de reservas; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { authOpcional } from "../../middlewares/authOpcional";
import { requireAuth } from "../../middlewares/requireAuth";
import { requireRol } from "../../middlewares/requireRol";
import { liberarReserva, mapaAsientos, miReserva, reservar } from "./reservas.controller";

// Se monta en /funciones, junto al router de funciones (rutas distintas, sin choque)
// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const reservasRouter = Router();
const comprador = [requireAuth, requireRol("CLIENTE", "TAQUILLERO", "ADMIN")];

reservasRouter.get("/:id/asientos", authOpcional, mapaAsientos);
reservasRouter.post("/:id/reservas", ...comprador, reservar);
reservasRouter.get("/:id/reservas/mia", ...comprador, miReserva);
reservasRouter.delete("/:id/reservas", ...comprador, liberarReserva);
