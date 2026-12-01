import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import { validarBody } from "../../middlewares/validar";
import { login, me, registrar } from "./auth.controller";
import { loginSchema, registroSchema } from "./auth.schemas";

export const authRouter = Router();

authRouter.post("/register", validarBody(registroSchema), registrar);
authRouter.post("/login", validarBody(loginSchema), login);
authRouter.get("/me", requireAuth, me);
