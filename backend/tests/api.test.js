// Pruebas de integración HTTP: arrancan la app en un puerto efímero y usan la base configurada.
const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const { app } = require("../dist/app");
const { prisma } = require("../dist/lib/prisma");

let server;
let baseUrl;

before(async () => {
  // El puerto 0 permite que el sistema operativo elija un puerto libre para la prueba.
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  // Cierra conexiones abiertas para que el proceso de pruebas termine limpiamente.
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await prisma.$disconnect();
});

async function request(path, options = {}) {
  // Centraliza la serialización JSON y devuelve el estado junto con el cuerpo parseado.
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

describe("CinemaHub API — Pruebas de integración", () => {
  // Verifica que la app responda antes de depender de una sesión o datos de catálogo.
  it("GET /health responde estado ok", async () => {
    const { status, data } = await request("/health");
    assert.equal(status, 200);
    assert.deepEqual(data, { estado: "ok" });
  });

  // Una contraseña incorrecta debe producir un error de autenticación sin filtrar datos.
  it("POST /api/v1/auth/login rechaza credenciales inválidas con 401", async () => {
    const { status, data } = await request("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "admin@cinemahub.pe",
        password: "clave-incorrecta",
      }),
    });
    assert.equal(status, 401);
    assert.ok(data.error?.mensaje);
  });

  // Recorre el flujo de autorización: anónimo, rol cliente sin permiso y administrador autorizado.
  it("Login ADMIN y control de acceso por rol en /api/v1/salas", async () => {
    const unauth = await request("/api/v1/salas");
    assert.equal(unauth.status, 401);

    const cliLogin = await request("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "cliente@cinemahub.pe",
        password: "Cinemahub123!",
      }),
    });
    assert.equal(cliLogin.status, 200);

    const forbidden = await request("/api/v1/salas", {
      headers: { Authorization: `Bearer ${cliLogin.data.token}` },
    });
    assert.equal(forbidden.status, 403);

    const admLogin = await request("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "admin@cinemahub.pe",
        password: "Cinemahub123!",
      }),
    });
    assert.equal(admLogin.status, 200);
    assert.equal(admLogin.data.usuario.rol, "ADMIN");

    const ok = await request("/api/v1/salas", {
      headers: { Authorization: `Bearer ${admLogin.data.token}` },
    });
    assert.equal(ok.status, 200);
    assert.ok(Array.isArray(ok.data.salas));
  });

  // Confirma que el catálogo público responde y conserva los nombres de propiedades de la API.
  it("GET /api/v1/peliculas devuelve el catálogo en camelCase", async () => {
    const { status, data } = await request("/api/v1/peliculas");
    assert.equal(status, 200);
    assert.ok(Array.isArray(data.peliculas));
    assert.ok(data.peliculas.length > 0);
    assert.ok("duracionMin" in data.peliculas[0]);
  });
});
