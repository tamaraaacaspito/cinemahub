/** Convierte fechas entre el calendario local de Lima y el formato DATE almacenado por PostgreSQL. */
// "fecha" de una función = día calendario en Lima (columna DATE, sin hora).
const formatoLima = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Lima",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Convierte un instante a la medianoche UTC del dia calendario correspondiente en Lima. */
export function fechaLima(d: Date): Date {
  return new Date(`${formatoLima.format(d)}T00:00:00.000Z`);
}

// Convierte una fecha YYYY-MM-DD a medianoche UTC, coincidiendo con la columna DATE de PostgreSQL.
export function fechaDesdeTexto(yyyyMmDd: string): Date {
  return new Date(`${yyyyMmDd}T00:00:00.000Z`);
}
