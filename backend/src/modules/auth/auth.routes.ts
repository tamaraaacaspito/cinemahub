/** Rutas HTTP del modulo de registro, acceso y consulta de identidad; definen endpoints y aplican validacion y controles de acceso. */
import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { validarBody } from "../../middlewares/validar";
import { login, me, registrar } from "./auth.controller";
import { loginSchema, registroSchema } from "./auth.schemas";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const authRouter = Router();

authRouter.post("/register", validarBody(registroSchema), registrar);
authRouter.post("/login", validarBody(loginSchema), login);
authRouter.get("/me", requireAuth, me);
