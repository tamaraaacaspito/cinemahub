import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import SeatMap from "../../components/SeatMap";
import Modal from "../../components/Modal";
import { FUNCIONES, PELICULAS } from "../../data/mock";

export default function TaquillaPOS() {
  const [selectedFuncionId, setSelectedFuncionId] = useState(FUNCIONES[0].id);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [paymentModal, setPaymentModal] = useState(false);
  const [soldToast, setSoldToast] = useState("");

  const funcion = useMemo(
    () => FUNCIONES.find((f) => f.id === selectedFuncionId) || FUNCIONES[0],
    [selectedFuncionId]
  );

  const pelicula = useMemo(
    () => PELICULAS.find((p) => p.id === funcion.peliculaId) || PELICULAS[0],
    [funcion.peliculaId]
  );

  const handleToggleSeat = (seatId) => {
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  };

  const total = selectedSeats.reduce(
    (sum, s) => sum + (s.startsWith("J") ? funcion.precioVip : funcion.precioGeneral),
    0
  );

  const handleConfirmSale = () => {
    setSoldToast(
      `Venta registrada: ${selectedSeats.join(", ")} — S/ ${total.toFixed(2)}`
    );
    setSelectedSeats([]);
    setPaymentModal(false);
    setTimeout(() => setSoldToast(""), 4000);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* POS Topbar */}
      <header className="fixed top-0 left-0 w-full z-40 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/20">
        <div className="h-16 px-space-md lg:px-margin flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-md">
            <Link to="/" className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary-container text-[26px]">
                theaters
              </span>
              <span className="font-headline-md text-on-surface uppercase">
                Cinema<span className="text-primary-container">Hub</span>
              </span>
            </Link>
            <div className="flex items-center gap-space-xs px-space-sm py-1 rounded-xl bg-surface-container-high">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span className="font-label-sm text-secondary uppercase tracking-wider">
                Taquilla POS • Caja 03
              </span>
            </div>
          </div>

          <div className="flex items-center gap-space-sm">
            <Link
              to="/dulceria"
              className="px-space-md py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high font-label-sm text-on-surface"
            >
              Ir a Dulcería
            </Link>
            <Link
              to="/admin"
              className="px-space-md py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high font-label-sm text-on-surface"
            >
              Panel Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-space-xl max-w-7xl mx-auto px-space-md lg:px-margin">
        {soldToast && (
          <div className="mb-space-md px-space-md py-space-sm rounded-xl bg-secondary/20 border border-secondary/40 text-secondary font-label-lg">
            {soldToast}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* Selector de función */}
          <div className="lg:col-span-3 flex flex-col gap-space-sm">
            <h1 className="font-headline-sm text-on-surface mb-1">
              Funciones Activas
            </h1>
            {FUNCIONES.map((fn) => {
              const mov = PELICULAS.find((p) => p.id === fn.peliculaId);
              const active = fn.id === selectedFuncionId;
              return (
                <button
                  key={fn.id}
                  type="button"
                  onClick={() => {
                    setSelectedFuncionId(fn.id);
                    setSelectedSeats([]);
                  }}
                  className={`p-space-md rounded-xl text-left border transition-all ${
                    active
                      ? "bg-primary-container/15 border-primary-container"
                      : "bg-surface-container border-outline-variant/20 hover:bg-surface-container-high"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-secondary">
                      {fn.hora} • {fn.formato}
                    </span>
                    <span className="font-label-sm text-on-surface-variant">
                      {fn.salaNombre}
                    </span>
                  </div>
                  <p className="font-label-lg text-on-surface mt-1 truncate">
                    {mov?.titulo}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Mapa de asientos */}
          <div className="lg:col-span-6">
            <Card className="border border-outline-variant/20">
              <div className="mb-space-md pb-space-sm border-b border-outline-variant/15 flex items-center justify-between">
                <div>
                  <h2 className="font-headline-sm text-on-surface">
                    {pelicula.titulo}
                  </h2>
                  <p className="font-body-sm text-on-surface-variant">
                    {funcion.salaNombre} • {funcion.hora} ({funcion.idioma})
                  </p>
                </div>
                <span className="px-space-sm py-1 rounded-lg bg-surface-container-high font-label-sm text-secondary">
                  {funcion.formato}
                </span>
              </div>

              <SeatMap
                compact
                occupiedSeats={funcion.ocupados}
                selectedSeats={selectedSeats}
                onToggleSeat={handleToggleSeat}
              />
            </Card>
          </div>

          {/* Ticket / Cobro rápido */}
          <div className="lg:col-span-3">
            <Card className="border border-outline-variant/20 flex flex-col gap-space-md sticky top-20">
              <h2 className="font-headline-sm text-on-surface">
                Orden Actual
              </h2>
              <div className="text-body-sm text-on-surface-variant">
                <p className="font-semibold text-on-surface">{pelicula.titulo}</p>
                <p>
                  {funcion.salaNombre} • {funcion.hora}
                </p>
              </div>

              <div className="p-space-sm rounded-xl bg-surface-container-low min-h-[72px]">
                <span className="font-label-sm text-on-surface-variant block mb-1">
                  Butacas ({selectedSeats.length})
                </span>
                {selectedSeats.length === 0 ? (
                  <span className="text-body-sm text-on-surface-variant/60">
                    Ninguna seleccionada
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {selectedSeats.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-label-sm text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-space-sm border-t border-outline-variant/15">
                <span className="font-label-lg text-on-surface-variant">
                  Total a Cobrar
                </span>
                <span className="font-headline-md text-secondary tabular-nums">
                  S/ {total.toFixed(2)}
                </span>
              </div>

              <Button
                size="lg"
                disabled={selectedSeats.length === 0}
                onClick={() => setPaymentModal(true)}
                className="w-full"
              >
                Cobrar e Imprimir
              </Button>
            </Card>
          </div>
        </div>
      </main>

      <Modal
        open={paymentModal}
        onClose={() => setPaymentModal(false)}
        title="Confirmar Cobro en Taquilla"
        subtitle={`${pelicula.titulo} • ${selectedSeats.join(", ")}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPaymentModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleConfirmSale}>Confirmar Pago</Button>
          </>
        }
      >
        <p className="font-body-md text-on-surface-variant">
          Total a cobrar al cliente:{" "}
          <strong className="text-secondary">S/ {total.toFixed(2)}</strong>
        </p>
      </Modal>
    </div>
  );
}
