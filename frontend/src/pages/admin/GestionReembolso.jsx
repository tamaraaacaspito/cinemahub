import React, { useEffect, useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import DataTable from "../../components/DataTable";
import Button from "../../components/Button";
import { apiFetch } from "../../api/client";

/** Revisión administrativa de solicitudes: permite aprobar o rechazar las que siguen pendientes. */
export default function GestionReembolso() {
  const [reembolsos, setReembolsos] = useState([]);
  const [error, setError] = useState("");

  const cargar = () => {
    // Mantiene la tabla sincronizada con el estado de reembolsos del servidor.
    apiFetch("/reembolsos")
      .then((res) => setReembolsos(res.reembolsos || []))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  const resolver = async (id, estado) => {
    try {
      // Envía el nuevo estado y recarga para reflejar el resultado autorizado por la API.
      await apiFetch(`/reembolsos/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ estado }),
      });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    {
      key: "ventaId",
      label: "Venta",
      render: (r) => r.venta?.id ?? "-",
    },
    {
      key: "monto",
      label: "Monto",
      render: (r) => (
        <span className="font-label-lg text-secondary tabular-nums">
          S/ {Number(r.monto).toFixed(2)}
        </span>
      ),
    },
    { key: "estado", label: "Estado" },
    {
      key: "acciones",
      label: "Acciones",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (r) =>
        r.estado === "SOLICITADO" ? (
          <div className="inline-flex gap-space-xs">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => resolver(r.id, "APROBADO")}
            >
              Aprobar
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => resolver(r.id, "RECHAZADO")}
            >
              Rechazar
            </Button>
          </div>
        ) : (
          <span className="font-body-sm text-on-surface-variant">
            Procesado
          </span>
        ),
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 lg:ml-72 p-space-md lg:p-space-xl flex flex-col gap-space-lg">
        <div>
          <span className="font-label-sm text-secondary uppercase tracking-wider">
            Atención al Cliente
          </span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            Gestión de Reembolsos
          </h1>
        </div>

        {error && (
          <div className="px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container">
            {error}
          </div>
        )}

        <DataTable columns={columns} data={reembolsos} />
      </main>
    </div>
  );
}
