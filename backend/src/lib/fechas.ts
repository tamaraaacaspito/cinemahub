// "fecha" de una función = día calendario en Lima (columna DATE, sin hora).
const formatoLima = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Lima",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function fechaLima(d: Date): Date {
  return new Date(`${formatoLima.format(d)}T00:00:00.000Z`);
}

// "2026-12-05" -> Date a medianoche UTC (coincide con la columna DATE de Postgres)
export function fechaDesdeTexto(yyyyMmDd: string): Date {
  return new Date(`${yyyyMmDd}T00:00:00.000Z`);
}
