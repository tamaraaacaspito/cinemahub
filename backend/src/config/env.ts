/** Carga y valida la configuracion de entorno antes de que arranque la aplicacion. */
import "dotenv/config";
import { z } from "zod";

const esquema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatoria"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET debe tener al menos 16 caracteres"),
  JWT_EXPIRES_IN: z.string().default("8h"),
  PORT: z.coerce.number().default(3000),
  FRONTEND_URL: z.string().default("http://localhost:5173"),
  RESERVA_MINUTOS: z.coerce.number().default(10),
});

const resultado = esquema.safeParse(process.env);

if (!resultado.success) {
  console.error("Variables de entorno inválidas:");
  for (const i of resultado.error.issues) console.error(` - ${i.path.join(".")}: ${i.message}`);
  process.exit(1);
}

export const env = resultado.data;
