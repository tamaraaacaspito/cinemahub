import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "../../components/AdminSidebar";
import Card from "../../components/Card";
import DataTable from "../../components/DataTable";
import { apiFetch } from "../../api/client";

/** Panel ejecutivo: combina películas, ventas y reembolsos para resumir la operación. */
export default function DashboardAdmin() {
  const [peliculas, setPeliculas] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [reembolsos, setReembolsos] = useState([]);

  useEffect(() => {
    // Las tres fuentes se solicitan juntas porque alimentan secciones independientes del tablero.
    Promise.all([
      apiFetch("/peliculas"),
      apiFetch("/ventas"),
      apiFetch("/reembolsos"),
    ])
      .then(([pRes, vRes, rRes]) => {
        setPeliculas(pRes.peliculas || []);
        setVentas(vRes.ventas || []);
        setReembolsos(rRes.reembolsos || []);
      })
      .catch(() => {});
  }, []);

  const confirmadas = ventas.filter((v) => v.estado === "CONFIRMADA");
  // Los indicadores se derivan de las respuestas para no duplicar datos en el estado del componente.
  const ingresosTotal = confirmadas.reduce((s, v) => s + Number(v.total), 0);

  const kpis = [
    {
      label: "Ingresos Confirmados",
      value: `S/ ${ingresosTotal.toFixed(2)}`,
      icon: "payments",
    },
    {
      label: "Ventas Confirmadas",
      value: String(confirmadas.length),
      icon: "confirmation_number",
    },
    {
      label: "Películas Activas",
      value: String(peliculas.length),
      icon: "theaters",
    },
    {
      label: "Reembolsos",
      value: String(reembolsos.length),
      icon: "currency_exchange",
    },
  ];

  const refundCols = [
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
        <span className="tabular-nums">S/ {Number(r.monto).toFixed(2)}</span>
      ),
    },
    { key: "estado", label: "Estado" },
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

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter">
          {kpis.map((kpi) => (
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
              <span className="font-headline-lg text-on-surface tabular-nums">
                {kpi.value}
              </span>
            </Card>
          ))}
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg">
          <div className="xl:col-span-7 flex flex-col gap-space-md">
            <h2 className="font-headline-sm text-on-surface">
              Solicitudes de Reembolso
            </h2>
            <DataTable columns={refundCols} data={reembolsos} />
          </div>

          <div className="xl:col-span-5 flex flex-col gap-space-md">
            <h2 className="font-headline-sm text-on-surface">
              Películas en Cartelera
            </h2>
            <Card className="border border-outline-variant/20 flex flex-col gap-space-sm">
              {peliculas.slice(0, 5).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-space-md p-space-sm rounded-xl bg-surface-container-low"
                >
                  <div className="min-w-0">
                    <p className="font-label-lg text-on-surface truncate">
                      {m.titulo}
                    </p>
                    <p className="font-body-sm text-on-surface-variant">
                      {(m.formatos || []).join(", ")} • {m.clasificacion}
                    </p>
                  </div>
                  <span className="font-label-sm text-secondary shrink-0">
                    {m.duracionMin}m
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
