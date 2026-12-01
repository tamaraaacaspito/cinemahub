import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import SeatMap from "../../components/SeatMap";
import Modal from "../../components/Modal";
import SlideSidebar from "../../components/SlideSidebar";
import { apiFetch } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

/** Punto de venta de taquilla: gestiona funciones, butacas, cobro y confirmación de ventas. */
export default function TaquillaPOS() {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [funciones, setFunciones] = useState([]);
  const [selectedFuncionId, setSelectedFuncionId] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [paymentModal, setPaymentModal] = useState(false);
  const [metodo, setMetodo] = useState("EFECTIVO");
  const [soldToast, setSoldToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // Carga las funciones disponibles y selecciona la primera para iniciar la venta.
    apiFetch("/funciones")
      .then((res) => {
        const list = res.funciones || [];
        setFunciones(list);
        if (list.length > 0) setSelectedFuncionId(list[0].id);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!selectedFuncionId) return;
    // Refresca la disponibilidad cuando cambia la función que está atendiendo el taquillero.
    apiFetch(`/funciones/${selectedFuncionId}/asientos`)
      .then((res) => {
        const list = res.asientos || [];
        setOccupiedSeats(
          list
            .filter((a) => a.estado !== "DISPONIBLE" && !a.esMio)
            .map((a) => a.codigo || `${a.fila}${a.numero}`)
        );
      })
      .catch(() => setOccupiedSeats([]));
  }, [selectedFuncionId]);

  const funcion = useMemo(
    () => funciones.find((f) => f.id === selectedFuncionId) || null,
    [funciones, selectedFuncionId]
  );

  const handleToggleSeat = (seatId) => {
    // Permite añadir o quitar butacas de la orden sin mutar el estado anterior.
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  };

  const total = selectedSeats.length * Number(funcion?.precio || 0);

  const handleConfirmSale = async () => {
    setError("");
    try {
      // Flujo presencial: reserva butacas, crea la venta y registra el pago aprobado.
      await apiFetch(`/funciones/${funcion.id}/reservas`, {
        method: "POST",
        body: JSON.stringify({ asientos: selectedSeats }),
      });
      const ventaRes = await apiFetch("/ventas", {
        method: "POST",
        body: JSON.stringify({ funcionId: funcion.id, productos: [] }),
      });
      await apiFetch(`/ventas/${ventaRes.venta.id}/pago`, {
        method: "POST",
        body: JSON.stringify({ metodo, resultado: "APROBADO" }),
      });
      setSoldToast(
        `Venta #${ventaRes.venta.id} confirmada: ${selectedSeats.join(", ")} — S/ ${total.toFixed(2)}`
      );
      setOccupiedSeats((prev) => [...prev, ...selectedSeats]);
      setSelectedSeats([]);
      setPaymentModal(false);
      setTimeout(() => setSoldToast(""), 5000);
    } catch (err) {
      setError(err.message || "Error al registrar venta en taquilla");
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <header className="fixed top-0 left-0 w-full z-40 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/20">
        <div className="h-16 px-space-md lg:px-margin flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-md">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="w-9 h-9 rounded-xl bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors"
              aria-label="Abrir menú lateral"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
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
                Taquilla POS • {user?.nombre}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-space-sm">
            {user?.rol === "ADMIN" && (
              <Link
                to="/admin"
                className="px-space-md py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high font-label-sm text-on-surface"
              >
                Panel Admin
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="px-space-md py-1.5 rounded-xl bg-surface-container-high font-label-sm text-on-surface"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-space-xl max-w-7xl mx-auto px-space-md lg:px-margin">
        {soldToast && (
          <div className="mb-space-md px-space-md py-space-sm rounded-xl bg-secondary/20 border border-secondary/40 text-secondary font-label-lg">
            {soldToast}
          </div>
        )}
        {error && (
          <div className="mb-space-md px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-3 flex flex-col gap-space-sm">
            <h1 className="font-headline-sm text-on-surface mb-1">
              Funciones Activas
            </h1>
            {funciones.map((fn) => {
              const active = fn.id === selectedFuncionId;
              // Cambiar la función reinicia la selección para evitar mezclar butacas de salas distintas.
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
                      {new Date(fn.horaInicio).toLocaleTimeString("es-PE", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="font-label-sm text-on-surface-variant">
                      {fn.sala?.nombre}
                    </span>
                  </div>
                  <p className="font-label-lg text-on-surface mt-1 truncate">
                    {fn.pelicula?.titulo}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <Card className="border border-outline-variant/20">
              <SeatMap
                compact
                occupiedSeats={occupiedSeats}
                selectedSeats={selectedSeats}
                onToggleSeat={handleToggleSeat}
              />
            </Card>
          </div>

          <div className="lg:col-span-3">
            <Card className="border border-outline-variant/20 flex flex-col gap-space-md sticky top-20">
              <h2 className="font-headline-sm text-on-surface">Orden Actual</h2>
              <div className="text-body-sm text-on-surface-variant">
                <p className="font-semibold text-on-surface">
                  {funcion?.pelicula?.titulo}
                </p>
                <p>{funcion?.sala?.nombre}</p>
              </div>
              <div className="p-space-sm rounded-xl bg-surface-container-low min-h-[72px]">
                <span className="font-label-sm text-on-surface-variant block mb-1">
                  Butacas ({selectedSeats.length})
                </span>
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
              </div>
              <div className="flex items-center justify-between pt-space-sm border-t border-outline-variant/15">
                <span className="font-label-lg text-on-surface-variant">
                  Total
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
        subtitle={`Butacas: ${selectedSeats.join(", ")}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPaymentModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleConfirmSale}>Confirmar Pago</Button>
          </>
        }
      >
        <div className="flex flex-col gap-space-md">
          <p className="font-body-md text-on-surface-variant">
            Total a cobrar:{" "}
            <strong className="text-secondary">S/ {total.toFixed(2)}</strong>
          </p>
          <select
            value={metodo}
            onChange={(e) => setMetodo(e.target.value)}
            className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
          >
            <option value="EFECTIVO">Efectivo</option>
            <option value="TARJETA">Tarjeta</option>
            <option value="YAPE">Yape</option>
          </select>
        </div>
      </Modal>
      <SlideSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
