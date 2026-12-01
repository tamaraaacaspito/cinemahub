import React from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "../../components/AdminSidebar";
import Card from "../../components/Card";
import DataTable from "../../components/DataTable";
import { ADMIN_KPIS, PELICULAS, REEMBOLSOS } from "../../data/mock";

export default function DashboardAdmin() {
  const refundCols = [
    { key: "id", label: "ID" },
    { key: "cliente", label: "Cliente" },
    { key: "pelicula", label: "Película" },
    {
      key: "monto",
      label: "Monto",
      render: (r) => <span className="tabular-nums">S/ {r.monto.toFixed(2)}</span>,
    },
    {
      key: "estado",
      label: "Estado",
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded-full font-label-sm text-[11px] ${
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
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 lg:ml-72 p-space-md lg:p-space-xl flex flex-col gap-space-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
          <div>
            <span className="font-label-sm text-secondary uppercase tracking-wider">
              Vista Ejecutiva
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Dashboard Administrativo
            </h1>
          </div>

          <Link
            to="/admin/peliculas"
            className="px-space-md py-space-sm rounded-xl bg-primary-container text-on-primary-container font-label-lg hover:opacity-90 transition-opacity inline-flex items-center gap-space-xs w-fit"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Gestionar Películas
          </Link>
        </div>

        {/* KPIs */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter">
          {ADMIN_KPIS.map((kpi) => (
            <Card
              key={kpi.label}
              className="border border-outline-variant/20 flex flex-col gap-space-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-on-surface-variant">
                  {kpi.label}
                </span>
                <span className="material-symbols-outlined text-secondary">
                  {kpi.icon}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-headline-lg text-on-surface tabular-nums">
                  {kpi.value}
                </span>
                <span className="font-label-sm text-secondary">{kpi.delta}</span>
              </div>
            </Card>
          ))}
        </section>

        {/* Cartelera activa resumen & reembolsos */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg">
          <div className="xl:col-span-7 flex flex-col gap-space-md">
            <h2 className="font-headline-sm text-on-surface">
              Solicitudes de Reembolso Recientes
            </h2>
            <DataTable columns={refundCols} data={REEMBOLSOS} />
          </div>

          <div className="xl:col-span-5 flex flex-col gap-space-md">
            <h2 className="font-headline-sm text-on-surface">
              Top Películas en Cartelera
            </h2>
            <Card className="border border-outline-variant/20 flex flex-col gap-space-sm">
              {PELICULAS.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-space-md p-space-sm rounded-xl bg-surface-container-low"
                >
                  <div className="flex items-center gap-space-sm min-w-0">
                    <img
                      src={m.posterUrl}
                      alt={m.titulo}
                      className="w-10 h-14 object-cover rounded-md"
                    />
                    <div className="min-w-0">
                      <p className="font-label-lg text-on-surface truncate">
                        {m.titulo}
                      </p>
                      <p className="font-body-sm text-on-surface-variant">
                        {m.formato} • {m.clasificacion}
                      </p>
                    </div>
                  </div>
                  <span className="font-label-sm text-secondary shrink-0">
                    ★ {m.rating}
                  </span>
                </div>
              ))}
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
