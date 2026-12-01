/** Reglas de negocio y operaciones de base de datos del modulo de catalogo y administracion de peliculas. */
import type { EstadoGeneral, Prisma } from "@prisma/client";
import { HttpError } from "../../lib/httpError";
import { prisma } from "../../lib/prisma";
import type { PeliculaBody, PeliculasQuery } from "./peliculas.schemas";

const funcionesFuturas = (): Prisma.FuncionWhereInput => ({
  estado: { in: ["PROGRAMADA", "REPROGRAMADA"] },
  horaInicio: { gt: new Date() },
});

const incluirFormatos = () =>
  ({
    funciones: { where: funcionesFuturas(), select: { sala: { select: { formato: true } } } },
  }) satisfies Prisma.PeliculaInclude;

// Quita la lista de funciones y deja solo lo que necesita la Cartelera (badge IMAX, etc.)
function presentar<T extends { funciones: { sala: { formato: string } }[] }>(p: T) {
  const { funciones, ...resto } = p;
  return {
    ...resto,
    formatos: [...new Set(funciones.map((f) => f.sala.formato))],
    tieneFunciones: funciones.length > 0,
  };
}

/** Consulta el catalogo segun filtros y aplica la visibilidad de peliculas inactivas para administradores. */
export async function listarPeliculas(q: PeliculasQuery, esAdmin: boolean) {
  const where: Prisma.PeliculaWhereInput = {};

  if (!esAdmin || !q.estado) where.estado = "ACTIVO";
  else if (q.estado !== "TODOS") where.estado = q.estado;

  if (q.genero) where.generos = { has: q.genero };
  if (q.q) where.titulo = { contains: q.q, mode: "insensitive" };
  if (q.enCartelera === "true") where.funciones = { some: funcionesFuturas() };

  const peliculas = await prisma.pelicula.findMany({
    where,
    include: incluirFormatos(),
    orderBy: { titulo: "asc" },
  });
  return peliculas.map(presentar);
}

/** Busca una pelicula por identificador y aplica la regla de visibilidad segun el rol. */
export async function obtenerPelicula(id: number, esAdmin: boolean) {
  const p = await prisma.pelicula.findUnique({ where: { id }, include: incluirFormatos() });
  if (!p || (p.estado === "INACTIVO" && !esAdmin)) throw new HttpError(404, "Película no encontrada");
  return presentar(p);
}

/** Valida y guarda una pelicula en el catalogo. */
export async function crearPelicula(d: PeliculaBody) {
  return prisma.pelicula.create({
    data: { ...d, posterUrl: d.posterUrl ?? null },
  });
}

/** Comprueba que la pelicula exista y actualiza sus datos de catalogo. */
export async function actualizarPelicula(id: number, d: PeliculaBody) {
  const actual = await prisma.pelicula.findUnique({ where: { id } });
  if (!actual) throw new HttpError(404, "Película no encontrada");

  // Si cambia la duración, las horas de fin de sus funciones quedarían mal calculadas (RN-17)
  if (d.duracionMin !== actual.duracionMin) {
    const n = await prisma.funcion.count({ where: { peliculaId: id, ...funcionesFuturas() } });
    if (n > 0) {
      throw new HttpError(409, "No se puede cambiar la duración: la película tiene funciones programadas. Cancélalas primero", {
        funcionesProgramadas: n,
      });
    }
  }
  return prisma.pelicula.update({ where: { id }, data: { ...d, posterUrl: d.posterUrl ?? null } });
}

/** Activa o desactiva una pelicula sin eliminar funciones relacionadas. */
export async function cambiarEstadoPelicula(id: number, estado: EstadoGeneral) {
  const actual = await prisma.pelicula.findUnique({ where: { id } });
  if (!actual) throw new HttpError(404, "Película no encontrada");

  // RN-16: nunca se borra, solo se desactiva. Y no se desactiva con funciones por venir.
  if (estado === "INACTIVO") {
    const n = await prisma.funcion.count({ where: { peliculaId: id, ...funcionesFuturas() } });
    if (n > 0) {
      throw new HttpError(409, "La película tiene funciones programadas. Cancélalas antes de desactivarla", {
        funcionesProgramadas: n,
      });
    }
  }
  return prisma.pelicula.update({ where: { id }, data: { estado } });
}
