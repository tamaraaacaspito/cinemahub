import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { apiFetch } from "../../api/client";

/** Resumen de compra: añade productos, calcula importes y confirma venta y pago. */
export default function Resumen() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state;
  const [productos, setProductos] = useState([]);
  const [dulceriaQty, setDulceriaQty] = useState({});
  const [metodoPago, setMetodoPago] = useState("TARJETA");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // El catálogo de dulcería es opcional; si no está disponible, se puede continuar solo con entradas.
    apiFetch("/productos")
      .then((res) => setProductos(res.productos || []))
      .catch(() => {});
  }, []);

  if (!state?.funcion) {
    return (
      <div className="min-h-screen bg-surface text-on-surface">
        <Navbar />
        <main className="pt-24 max-w-xl mx-auto px-space-md text-center">
          <Card>
            <h1 className="font-headline-md text-on-surface">
              Sin selección activa
            </h1>
            <p className="font-body-md text-on-surface-variant mt-2 mb-space-md">
              Selecciona una función y tus butacas desde la cartelera.
            </p>
            <Button onClick={() => navigate("/")}>Ir a Cartelera</Button>
          </Card>
        </main>
      </div>
    );
  }

  const updateQty = (id, delta) => {
    // El límite inferior en cero impide cantidades negativas en el carrito.
    setDulceriaQty((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const subtotalDulceria = productos.reduce(
    (sum, prod) => sum + Number(prod.precio) * (dulceriaQty[prod.id] || 0),
    0
  );
  const total = Number(state.subtotalEntradas || 0) + subtotalDulceria;

  const handlePay = async () => {
    setError("");
    setSubmitting(true);
    try {
      // Convierte el mapa local de cantidades en el formato de líneas que espera el endpoint de ventas.
      const itemsProductos = Object.entries(dulceriaQty)
        .filter(([, qty]) => qty > 0)
        .map(([productoId, cantidad]) => ({
          productoId: Number(productoId),
          cantidad,
        }));

      const ventaRes = await apiFetch("/ventas", {
        method: "POST",
        body: JSON.stringify({
          funcionId: state.funcion.id,
          productos: itemsProductos,
        }),
      });

      // La compra y su pago son operaciones separadas; solo se navega tras completar ambas.
      await apiFetch(`/ventas/${ventaRes.venta.id}/pago`, {
        method: "POST",
        body: JSON.stringify({
          metodo: metodoPago,
          resultado: "APROBADO",
        }),
      });

      navigate("/mis-entradas", { replace: true });
    } catch (err) {
      setError(err.message || "Error al procesar la compra");
    } finally {
      setSubmitting(false);
    }
  };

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

        {error && (
          <div className="mb-space-md px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
          <div className="lg:col-span-7 flex flex-col gap-space-lg">
            <Card className="border border-outline-variant/20">
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-md">
                Agrega Dulcería
              </h2>
              <div className="flex flex-col gap-space-sm">
                {productos.slice(0, 6).map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low"
                  >
                    <div>
                      <p className="font-label-lg text-on-surface">
                        {prod.nombre}
                      </p>
                      <span className="font-label-sm text-secondary">
                        S/ {Number(prod.precio).toFixed(2)} • Stock: {prod.stock}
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

            <Card className="border border-outline-variant/20">
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-md">
                Método de Pago
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                {[
                  { id: "TARJETA", label: "Tarjeta" },
                  { id: "YAPE", label: "Yape" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetodoPago(m.id)}
                    className={`p-space-md rounded-xl border text-left transition-all ${
                      metodoPago === m.id
                        ? "bg-primary-container/15 border-primary-container text-on-surface"
                        : "bg-surface-container-low border-outline-variant/20 text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <p className="font-label-lg">{m.label}</p>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card className="sticky top-24 border border-outline-variant/20 flex flex-col gap-space-md">
              <div>
                <h3 className="font-headline-sm text-on-surface">
                  {state.funcion.pelicula?.titulo}
                </h3>
                <p className="font-body-sm text-on-surface-variant">
                  {state.funcion.sala?.nombre}
                </p>
                <p className="font-label-sm text-secondary mt-1">
                  Asientos: {state.selectedSeats.join(", ")}
                </p>
              </div>

              <div className="flex flex-col gap-space-xs text-body-md">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">
                    Entradas ({state.selectedSeats.length})
                  </span>
                  <span className="tabular-nums">
                    S/ {Number(state.subtotalEntradas).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Dulcería</span>
                  <span className="tabular-nums">
                    S/ {subtotalDulceria.toFixed(2)}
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
                disabled={submitting}
                onClick={handlePay}
              >
                <span>
                  {submitting
                    ? "Procesando pago..."
                    : `Confirmar y Pagar (${metodoPago})`}
                </span>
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
