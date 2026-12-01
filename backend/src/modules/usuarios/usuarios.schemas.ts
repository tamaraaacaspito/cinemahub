/** Esquemas Zod del modulo de administracion de cuentas, roles y estados; definen las entradas aceptadas por la API. */
import { z } from "zod";

const rol = z.enum(["CLIENTE", "TAQUILLERO", "DULCERO", "ADMIN"], { message: "Rol no válido" });
const nombre = z.string({ message: "El nombre es obligatorio" }).trim().min(2, "El nombre es muy corto").max(80);
const email = z.string({ message: "El correo es obligatorio" }).trim().toLowerCase().email("Correo no válido");
const password = z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(72);

/** Valida los campos y restricciones de export const crearUsuarioBody = z.object antes de ejecutar la operacion. */
export const crearUsuarioBody = z.object({ nombre, email, password, rol });

// La contraseña es opcional: si no viene, se conserva la actual
/** Valida los campos y restricciones de export const actualizarUsuarioBody = z.object antes de ejecutar la operacion. */
export const actualizarUsuarioBody = z.object({ nombre, email, rol, password: password.optional() });

/** Valida los campos y restricciones de export const usuariosQuery = z.object antes de ejecutar la operacion. */
export const usuariosQuery = z.object({
  rol: rol.optional(),
  estado: z.enum(["ACTIVO", "INACTIVO"]).optional(),
  q: z.string().trim().min(1).optional(),
});
