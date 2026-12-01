# Fase 0 – cómo aplicarlo

1. Copia `docker-compose.yml` a la raíz del repo y `backend/.env.example` + `backend/prisma/*` a `backend/`.
2. En `backend/`:
   ```bash
   cp .env.example .env
   npm i bcryptjs
   npm i -D tsx @types/bcryptjs      # si bcryptjs ya trae tipos, puedes omitir @types
   ```
3. En `backend/package.json` agrega:
   ```json
   "prisma": { "seed": "tsx prisma/seed.ts" }
   ```
4. Levantar todo:
   ```bash
   docker compose up -d
   npx prisma migrate dev --name init
   npx prisma db seed
   npx prisma studio
   ```
Usuarios de prueba (clave `Cinemahub123!`): admin@, taquilla@, dulceria@, cliente@cinemahub.pe

## Guía rápida del backend

- `src/modules/` separa la API por dominio. En cada módulo, `*.routes.ts` declara endpoints y permisos, `*.schemas.ts` valida entradas, `*.controller.ts` adapta HTTP y `*.service.ts` aplica reglas de negocio y consulta Prisma.
- `src/middlewares/` procesa autenticación, roles, validación y errores. El usuario autenticado se adjunta a `req.user`; las rutas protegidas consultan además que la cuenta siga activa.
- `src/lib/` contiene utilidades compartidas para fechas de Lima, JWT, errores HTTP, Prisma y liberación de reservas temporales.
- `prisma/schema.prisma` describe entidades, relaciones, estados e índices. `prisma/seed.ts` reconstruye datos de demostración y no debe ejecutarse en producción.
- Los datos de entrada se validan con Zod antes de llegar al controlador. Los servicios realizan las comprobaciones de negocio y usan transacciones cuando una operación afecta varias tablas.

### Comandos útiles

Desde `backend/`, `npm run dev` inicia el servidor de desarrollo, `npm run build` verifica y compila TypeScript a `dist/`, y `npm test` compila y ejecuta las pruebas HTTP de `tests/api.test.js`. Las pruebas requieren una base de datos configurada y datos de prueba para los casos que inician sesión.

`tsconfig.json` limita la compilación al código TypeScript de `src/`, activa el modo estricto y coloca la salida en `dist/`. `package.json` define los comandos y dependencias del backend.