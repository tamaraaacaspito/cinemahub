import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import SeatMap from "../../components/SeatMap";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { apiFetch } from "../../api/client";

/** Selección de butacas para una función: consulta disponibilidad y crea una reserva temporal. */
export default function Asientos() {
  const { funcionId } = useParams();
  const navigate = useNavigate();

  const [funcion, setFuncion] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // Carga en paralelo la función y su mapa de butacas; ignora respuestas de una ruta ya abandonada.
    Promise.all([
      apiFetch(`/funciones/${funcionId}`),
      apiFetch(`/funciones/${funcionId}/asientos`),
    ])
      .then(([fRes, aRes]) => {
        if (cancelled) return;
        setFuncion(fRes.funcion);
        const list = aRes.asientos || [];
        const occ = list
          .filter((a) => a.estado !== "DISPONIBLE" && !a.esMio)
          .map((a) => a.codigo || `${a.fila}${a.numero}`);
        const mine = list
          .filter((a) => a.esMio)
          .map((a) => a.codigo || `${a.fila}${a.numero}`);
        setOccupiedSeats(occ);
        setSelectedSeats(mine);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Error al cargar asientos");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [funcionId]);

  const handleToggleSeat = (seatId) => {
    // Alterna la butaca pulsada sin mutar el arreglo de selección existente.
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  };

  const precioUnitario = Number(funcion?.precio || 0);
  const subtotal = useMemo(
    () => selectedSeats.length * precioUnitario,
    [selectedSeats.length, precioUnitario]
  );

  const handleContinue = async () => {
    setError("");
    setReserving(true);
    try {
      // La reserva bloquea las butacas y su vencimiento se transporta al resumen mediante el estado de ruta.
      const res = await apiFetch(`/funciones/${funcionId}/reservas`, {
        method: "POST",
        body: JSON.stringify({ asientos: selectedSeats }),
      });
      navigate("/resumen", {
        state: {
          funcion,
          selectedSeats,
          subtotalEntradas: subtotal,
          expiraEn: res.reserva?.expiraEn,
        },
      });
    } catch (err) {
      setError(err.message || "No se pudo reservar los asientos");
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar />

      <main className="pt-20 pb-space-xl max-w-7xl mx-auto px-space-md lg:px-margin">
        {error && (
          <div className="mb-space-md px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container">
            {error}
          </div>
        )}

        {loading || !funcion ? (
          <div className="py-space-xl text-center text-on-surface-variant">
            Cargando mapa de butacas...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
            <div className="lg:col-span-8">
              <Card className="border border-outline-variant/20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-lg pb-space-md border-b border-outline-variant/15">
                  <div>
                    <span className="font-label-sm text-secondary uppercase tracking-wider">
                      Paso 1 de 2 • Selección de Butacas
                    </span>
                    <h1 className="font-headline-md text-headline-md text-on-surface mt-0.5">
                      {funcion.pelicula?.titulo}
                    </h1>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-label-lg text-on-surface">
                      {funcion.sala?.nombre}
                    </p>
                    <p className="font-body-sm text-on-surface-variant">
                      {new Date(funcion.horaInicio).toLocaleTimeString("es-PE", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      ({funcion.sala?.formato || "2D"})
                    </p>
                  </div>
                </div>

                <SeatMap
                  occupiedSeats={occupiedSeats}
                  selectedSeats={selectedSeats}
                  onToggleSeat={handleToggleSeat}
                />
              </Card>
            </div>

            <div className="lg:col-span-4">
              <Card className="sticky top-24 border border-outline-variant/20 flex flex-col gap-space-md">
                <div>
                  <h2 className="font-headline-sm text-on-surface">
                    {funcion.pelicula?.titulo}
                  </h2>
                  <p className="font-label-sm text-secondary mt-1">
                    {funcion.sala?.nombre} • S/ {precioUnitario.toFixed(2)} c/u
                  </p>
                </div>

                <div className="p-space-sm rounded-xl bg-surface-container-low min-h-[72px]">
                  <span className="font-label-sm text-on-surface-variant uppercase block mb-1">
                    Asientos Seleccionados ({selectedSeats.length})
                  </span>
                  {selectedSeats.length === 0 ? (
                    <p className="font-body-sm text-on-surface-variant italic">
                      Haz clic en las butacas disponibles.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-space-xs">
                      {selectedSeats.map((s) => (
                        <span
                          key={s}
                          className="px-space-sm py-1 rounded-lg font-label-sm bg-primary-container/20 text-primary border border-primary/40"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-space-md border-t border-outline-variant/15 flex items-center justify-between">
                  <span className="font-body-md text-on-surface-variant">
                    Subtotal Entradas
                  </span>
                  <span className="font-headline-md text-on-surface tabular-nums">
                    S/ {subtotal.toFixed(2)}
                  </span>
                </div>

                <Button
                  disabled={selectedSeats.length === 0 || reserving}
                  onClick={handleContinue}
                  className="w-full"
                  size="lg"
                >
                  <span>
                    {reserving ? "Reservando..." : "Reservar y Continuar"}
                  </span>
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_forward
                  </span>
                </Button>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
