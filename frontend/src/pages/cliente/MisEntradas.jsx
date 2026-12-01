import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import { apiFetch } from "../../api/client";

/** Billetera del cliente: enumera compras confirmadas y muestra sus entradas QR en un diálogo. */
export default function MisEntradas() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntradas, setSelectedEntradas] = useState(null);

  useEffect(() => {
    // Solo se muestran ventas completadas; si falla la consulta, la lista queda vacía.
    apiFetch("/ventas?estado=CONFIRMADA")
      .then((res) => setVentas(res.ventas || []))
      .catch(() => setVentas([]))
      .finally(() => setLoading(false));
  }, []);

  const openQr = async (ventaId) => {
    try {
      // Las entradas se consultan bajo demanda para no descargar sus datos si no se abren.
      const res = await apiFetch(`/ventas/${ventaId}/entradas`);
      setSelectedEntradas({ ventaId, entradas: res.entradas || [] });
    } catch {
      setSelectedEntradas({ ventaId, entradas: [] });
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar />

      <main className="pt-20 pb-space-xl max-w-5xl mx-auto px-space-md lg:px-margin">
        <div className="mb-space-xl">
          <span className="font-label-sm text-secondary uppercase tracking-wider">
            Billetera Digital
          </span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            Mis Entradas
          </h1>
          <p className="font-body-md text-on-surface-variant mt-1">
            Presenta el código QR en el ingreso de la sala y en dulcería.
          </p>
        </div>

        {loading ? (
          <p className="text-on-surface-variant">Cargando compras...</p>
        ) : ventas.length === 0 ? (
          <Card>
            <p className="text-on-surface-variant">
              Aún no tienes entradas confirmadas.
            </p>
          </Card>
        ) : (
          <div className="flex flex-col gap-space-md">
            {ventas.map((v) => (
              <Card
                key={v.id}
                className="border border-outline-variant/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-lg"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-sm text-on-surface-variant">
                      Venta #{v.id}
                    </span>
                    <span className="px-2 py-0.5 rounded-full font-label-sm text-[11px] bg-secondary/20 text-secondary">
                      {v.estado}
                    </span>
                  </div>
                  <p className="font-body-sm text-on-surface-variant">
                    {new Date(v.fecha).toLocaleString("es-PE")} •{" "}
                    {v.metodoPago || "ONLINE"}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-space-sm">
                  <span className="font-headline-sm text-secondary tabular-nums">
                    S/ {Number(v.total).toFixed(2)}
                  </span>
                  <Button onClick={() => openQr(v.id)}>
                    <span className="material-symbols-outlined text-[18px]">
                      qr_code_2
                    </span>
                    <span>Ver Entradas QR</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Modal
        open={Boolean(selectedEntradas)}
        onClose={() => setSelectedEntradas(null)}
        title={`Entradas Venta #${selectedEntradas?.ventaId || ""}`}
      >
        <div className="flex flex-col gap-space-md">
          {(selectedEntradas?.entradas || []).map((ent) => (
            <div
              key={ent.id}
              className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-low"
            >
              <div>
                <p className="font-label-lg text-on-surface">{ent.codigo}</p>
                <p className="font-body-sm text-on-surface-variant">
                  Estado: {ent.estado}
                </p>
              </div>
              <span className="material-symbols-outlined text-[36px] text-secondary">
                qr_code_2
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
