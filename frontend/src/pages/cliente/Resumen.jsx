import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { FUNCIONES, PELICULAS, PRODUCTOS_DULCERIA } from "../../data/mock";

export default function Resumen() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {
    funcion: FUNCIONES[0],
    pelicula: PELICULAS[0],
    selectedSeats: ["F4", "F5"],
    subtotalEntradas: FUNCIONES[0].precioGeneral * 2,
  };

  const [dulceriaQty, setDulceriaQty] = useState({});
  const [metodoPago, setMetodoPago] = useState("Tarjeta");

  const updateQty = (id, delta) => {
    setDulceriaQty((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const subtotalDulceria = PRODUCTOS_DULCERIA.slice(0, 4).reduce(
    (sum, prod) => sum + prod.precio * (dulceriaQty[prod.id] || 0),
    0
  );

  const cargoServicio = 3.5;
  const total = state.subtotalEntradas + subtotalDulceria + cargoServicio;

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar />

      <main className="pt-20 pb-space-xl max-w-6xl mx-auto px-space-md lg:px-margin">
        <div className="mb-space-lg">
          <span className="font-label-sm text-secondary uppercase tracking-wider">
            Paso 2 de 2 • Resumen y Pago
          </span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            Resumen de Compra
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
          <div className="lg:col-span-7 flex flex-col gap-space-lg">
            {/* Dulcería rápida */}
            <Card className="border border-outline-variant/20">
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-md">
                Agrega Dulcería a tu Función
              </h2>
              <div className="flex flex-col gap-space-sm">
                {PRODUCTOS_DULCERIA.slice(0, 4).map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low"
                  >
                    <div>
                      <p className="font-label-lg text-on-surface">
                        {prod.nombre}
                      </p>
                      <p className="font-body-sm text-on-surface-variant">
                        {prod.descripcion}
                      </p>
                      <span className="font-label-sm text-secondary">
                        S/ {prod.precio.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-space-sm">
                      <button
                        type="button"
                        onClick={() => updateQty(prod.id, -1)}
                        className="w-8 h-8 rounded-lg bg-surface-container-high hover:bg-surface-container-highest flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-label-lg tabular-nums">
                        {dulceriaQty[prod.id] || 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(prod.id, 1)}
                        className="w-8 h-8 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Método de Pago */}
            <Card className="border border-outline-variant/20">
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-md">
                Método de Pago
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                {["Tarjeta", "Yape / Plin", "Puntos CinemaHub"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMetodoPago(m)}
                    className={`p-space-md rounded-xl border text-left transition-all ${
                      metodoPago === m
                        ? "bg-primary-container/15 border-primary-container text-on-surface"
                        : "bg-surface-container-low border-outline-variant/20 text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <p className="font-label-lg">{m}</p>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Totales */}
          <div className="lg:col-span-5">
            <Card className="sticky top-24 border border-outline-variant/20 flex flex-col gap-space-md">
              <div className="flex items-center gap-space-md pb-space-md border-b border-outline-variant/15">
                <img
                  src={state.pelicula.posterUrl}
                  alt={state.pelicula.titulo}
                  className="w-16 h-24 rounded-lg object-cover"
                />
                <div>
                  <h3 className="font-headline-sm text-on-surface">
                    {state.pelicula.titulo}
                  </h3>
                  <p className="font-body-sm text-on-surface-variant">
                    {state.funcion.salaNombre} • {state.funcion.hora}
                  </p>
                  <p className="font-label-sm text-secondary mt-1">
                    Asientos: {state.selectedSeats.join(", ")}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs text-body-md">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">
                    Entradas ({state.selectedSeats.length})
                  </span>
                  <span className="tabular-nums">
                    S/ {state.subtotalEntradas.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Dulcería</span>
                  <span className="tabular-nums">
                    S/ {subtotalDulceria.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">
                    Cargo por servicio
                  </span>
                  <span className="tabular-nums">
                    S/ {cargoServicio.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="pt-space-md border-t border-outline-variant/15 flex items-center justify-between">
                <span className="font-headline-sm text-on-surface">Total</span>
                <span className="font-headline-md text-secondary tabular-nums">
                  S/ {total.toFixed(2)}
                </span>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={() => navigate("/mis-entradas")}
              >
                <span>Confirmar y Pagar ({metodoPago})</span>
                <span className="material-symbols-outlined text-[18px]">
                  check_circle
                </span>
              </Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
