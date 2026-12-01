import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import SeatMap from "../../components/SeatMap";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { FUNCIONES, PELICULAS } from "../../data/mock";

export default function Asientos() {
  const { funcionId } = useParams();
  const navigate = useNavigate();

  const funcion = useMemo(
    () => FUNCIONES.find((f) => f.id === funcionId) || FUNCIONES[0],
    [funcionId]
  );
  const pelicula = useMemo(
    () => PELICULAS.find((m) => m.id === funcion.peliculaId) || PELICULAS[0],
    [funcion.peliculaId]
  );

  const [selectedSeats, setSelectedSeats] = useState([]);

  const handleToggleSeat = (seatId) => {
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  };

  const subtotal = selectedSeats.reduce((acc, seat) => {
    const isVip = seat.startsWith("J");
    return acc + (isVip ? funcion.precioVip : funcion.precioGeneral);
  }, 0);

  const handleContinue = () => {
    navigate("/resumen", {
      state: {
        funcion,
        pelicula,
        selectedSeats,
        subtotalEntradas: subtotal,
      },
    });
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar />

      <main className="pt-20 pb-space-xl max-w-7xl mx-auto px-space-md lg:px-margin">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          {/* Mapa de Butacas */}
          <div className="lg:col-span-8">
            <Card className="border border-outline-variant/20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-lg pb-space-md border-b border-outline-variant/15">
                <div>
                  <span className="font-label-sm text-secondary uppercase tracking-wider">
                    Paso 1 de 2 • Selección de Butacas
                  </span>
                  <h1 className="font-headline-md text-headline-md text-on-surface mt-0.5">
                    {pelicula.titulo}
                  </h1>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-label-lg text-on-surface">
                    {funcion.salaNombre}
                  </p>
                  <p className="font-body-sm text-on-surface-variant">
                    {funcion.fecha} • {funcion.hora} ({funcion.formato})
                  </p>
                </div>
              </div>

              <SeatMap
                occupiedSeats={funcion.ocupados}
                selectedSeats={selectedSeats}
                onToggleSeat={handleToggleSeat}
              />
            </Card>
          </div>

          {/* Resumen lateral */}
          <div className="lg:col-span-4">
            <Card className="sticky top-24 border border-outline-variant/20 flex flex-col gap-space-md">
              <div className="flex items-center gap-space-md pb-space-md border-b border-outline-variant/15">
                <img
                  src={pelicula.posterUrl}
                  alt={pelicula.titulo}
                  className="w-16 h-24 object-cover rounded-lg"
                />
                <div className="min-w-0">
                  <h2 className="font-headline-sm text-on-surface truncate">
                    {pelicula.titulo}
                  </h2>
                  <p className="font-body-sm text-on-surface-variant">
                    {funcion.formato} • {funcion.idioma}
                  </p>
                  <p className="font-label-sm text-secondary mt-1">
                    {funcion.salaNombre} • {funcion.hora}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs">
                <span className="font-label-sm text-on-surface-variant uppercase">
                  Asientos Seleccionados ({selectedSeats.length})
                </span>
                {selectedSeats.length === 0 ? (
                  <p className="font-body-sm text-on-surface-variant italic">
                    Haz clic en las butacas disponibles para seleccionarlas.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-space-xs">
                    {selectedSeats.map((s) => (
                      <span
                        key={s}
                        className={`px-space-sm py-1 rounded-lg font-label-sm ${
                          s.startsWith("J")
                            ? "bg-secondary/20 text-secondary border border-secondary/40"
                            : "bg-primary-container/20 text-primary border border-primary/40"
                        }`}
                      >
                        {s} {s.startsWith("J") ? "(VIP)" : ""}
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
                disabled={selectedSeats.length === 0}
                onClick={handleContinue}
                className="w-full"
                size="lg"
              >
                <span>Continuar al Resumen</span>
                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
