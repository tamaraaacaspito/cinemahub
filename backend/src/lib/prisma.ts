/** Comparte una unica instancia del cliente de Prisma entre los modulos de la API. */
import { PrismaClient } from "@prisma/client";

// Una sola instancia para toda la app
export const prisma = new PrismaClient();
