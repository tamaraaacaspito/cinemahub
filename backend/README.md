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