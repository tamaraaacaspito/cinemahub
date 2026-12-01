/** Esquemas Zod del modulo de registro, acceso y consulta de identidad; definen las entradas aceptadas por la API. */
import { z } from "zod";

const email = z
  .string({ message: "El correo es obligatorio" })
  .trim()
  .toLowerCase()
  .email("Correo no válido");

/** Valida los campos y restricciones de export const registroSchema = z.object antes de ejecutar la operacion. */
export const registroSchema = z.object({
  nombre: z.string({ message: "El nombre es obligatorio" }).trim().min(2, "El nombre es muy corto").max(80),
  email,
  password: z
    .string({ message: "La contraseña es obligatoria" })
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "La contraseña es demasiado larga"), // límite de bcrypt
});

/** Valida los campos y restricciones de export const loginSchema = z.object antes de ejecutar la operacion. */
export const loginSchema = z.object({
  email,
  password: z.string({ message: "La contraseña es obligatoria" }).min(1, "La contraseña es obligatoria"),
});

export type RegistroInput = z.infer<typeof registroSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
