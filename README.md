# CinemaHub — Sistema de Cine Web

Monorepo para la gestión integral de cine: cartelera web, reserva temporal de butacas, venta de entradas y dulcería (web y taquilla POS), despacho de dulcería y panel administrativo.

## Estructura del repositorio

```text
cinemahub/
├── backend/          # API REST (Express 5 + TypeScript + Prisma + PostgreSQL)
├── frontend/         # SPA (React 19 + Vite + Tailwind CSS v3 + React Router)
├── docs/             # Contrato OpenAPI (docs/openapi.yaml)
└── docker-compose.yaml
```

## Requisitos previos

- Node.js 20+
- Docker y Docker Compose (para PostgreSQL)

## Puesta en marcha

### 1. Base de datos (PostgreSQL)

```powershell
docker compose up -d
```

### 2. Backend (`/api/v1`)

```powershell
cd backend
copy .env.example .env
npm install
npx prisma migrate deploy
npx prisma generate
npx tsx prisma/seed.ts
npm run dev
```

El servidor queda disponible en `http://localhost:3000/api/v1` (healthcheck en `http://localhost:3000/health`).

#### Credenciales de desarrollo (seed)

| Rol | Correo | Contraseña |
|---|---|---|
| `ADMIN` | `admin@cinemahub.pe` | `Cinemahub123!` |
| `TAQUILLERO` | `taquilla@cinemahub.pe` | `Cinemahub123!` |
| `DULCERO` | `dulceria@cinemahub.pe` | `Cinemahub123!` |
| `CLIENTE` | `cliente@cinemahub.pe` | `Cinemahub123!` |

#### Pruebas del backend

```powershell
cd backend
npm test
```

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Por defecto se sirve en `http://localhost:5173` y se conecta a `http://localhost:3000/api/v1` (configurable mediante `VITE_API_URL`).

## Documentación de la API

El contrato completo de endpoints, esquemas, roles y códigos de estado se encuentra en [docs/openapi.yaml](docs/openapi.yaml).
