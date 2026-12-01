import React, { useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import DataTable from "../../components/DataTable";
import Button from "../../components/Button";
import { REEMBOLSOS } from "../../data/mock";

export default function GestionReembolso() {
  const [reembolsos, setReembolsos] = useState(REEMBOLSOS);

  const updateEstado = (id, estado) => {
    setReembolsos((prev) =>
      prev.map((r) => (r.id === id ? { ...r, estado } : r))
    );
  };

  const columns = [
    { key: "id", label: "Solicitud" },
    {
      key: "cliente",
      label: "Cliente / Ticket",
      render: (r) => (
        <div>
          <p className="font-label-lg text-on-surface">{r.cliente}</p>
          <p className="font-body-sm text-on-surface-variant">
            {r.ticketId} • {r.pelicula}
          </p>
        </div>
      ),
    },
    { key: "motivo", label: "Motivo" },
    {
      key: "monto",
      label: "Monto",
      render: (r) => (
        <span className="font-label-lg text-secondary tabular-nums">
          S/ {r.monto.toFixed(2)}
        </span>
      ),
    },
    {
      key: "estado",
      label: "Estado",
      render: (r) => (
        <span
          className={`px-2.5 py-1 rounded-full font-label-sm text-[11px] ${
            r.estado === "Aprobado"
              ? "bg-secondary/20 text-secondary"
              : r.estado === "Pendiente"
              ? "bg-tertiary/20 text-tertiary"
              : "bg-error-container text-on-error-container"
          }`}
        >
          {r.estado}
        </span>
      ),
    },
    {
      key: "acciones",
      label: "Acciones",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (r) =>
        r.estado === "Pendiente" ? (
          <div className="inline-flex gap-space-xs">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => updateEstado(r.id, "Aprobado")}
            >
              Aprobar
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => updateEstado(r.id, "Rechazado")}
            >
              Rechazar
            </Button>
          </div>
        ) : (
          <span className="font-body-sm text-on-surface-variant">Procesado</span>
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

        <DataTable columns={columns} data={reembolsos} />
      </main>
    </div>
  );
}
