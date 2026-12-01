import { z } from "zod";

const rol = z.enum(["CLIENTE", "TAQUILLERO", "DULCERO", "ADMIN"], { message: "Rol no válido" });
const nombre = z.string({ message: "El nombre es obligatorio" }).trim().min(2, "El nombre es muy corto").max(80);
const email = z.string({ message: "El correo es obligatorio" }).trim().toLowerCase().email("Correo no válido");
const password = z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(72);

export const crearUsuarioBody = z.object({ nombre, email, password, rol });

// La contraseña es opcional: si no viene, se conserva la actual
export const actualizarUsuarioBody = z.object({ nombre, email, rol, password: password.optional() });

export const usuariosQuery = z.object({
  rol: rol.optional(),
  estado: z.enum(["ACTIVO", "INACTIVO"]).optional(),
  q: z.string().trim().min(1).optional(),
});
