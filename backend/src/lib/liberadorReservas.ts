/** Programa la liberacion periodica de asientos cuyo plazo de reserva expiro. */
import { liberarReservasVencidas } from "../modules/reservas/reservas.service";

// Corre cada 30 s y libera las reservas cuyo plazo venció (RN-05).
// Aunque la tarea se retrase, el mapa de asientos y reservar() ya tratan
// una reserva vencida como disponible: la tarea solo mantiene la BD limpia.
export function iniciarLiberadorDeReservas(cadaMs = 30_000) {
  const temporizador = setInterval(async () => {
    try {
      const n = await liberarReservasVencidas();
      if (n > 0) console.log(`Reservas vencidas liberadas: ${n} asiento(s)`);
    } catch (e) {
      console.error("Error al liberar reservas vencidas:", e);
    }
  }, cadaMs);
  temporizador.unref(); // no impide que el proceso termine
  return temporizador;
}
