import React, { useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import DataTable from "../../components/DataTable";
import { PEDIDOS_DULCERIA, PRODUCTOS_DULCERIA } from "../../data/mock";

export default function PanelDulceria() {
  const [pedidos, setPedidos] = useState(PEDIDOS_DULCERIA);
  const [filtroEstado, setFiltroEstado] = useState("Todos");

  const avanzarEstado = (id) => {
    const nextMap = {
      Pendiente: "En Preparación",
      "En Preparación": "Listo para Entrega",
      "Listo para Entrega": "Entregado",
    };
    setPedidos((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, estado: nextMap[p.estado] || "Entregado" } : p
      )
    );
  };

  const pedidosFiltrados = pedidos.filter(
    (p) => filtroEstado === "Todos" || p.estado === filtroEstado
  );

  const columns = [
    { key: "id", label: "SKU" },
    { key: "nombre", label: "Producto" },
    { key: "categoria", label: "Categoría" },
    {
      key: "precio",
      label: "Precio",
      render: (row) => <span className="tabular-nums">S/ {row.precio.toFixed(2)}</span>,
    },
    {
      key: "stock",
      label: "Stock",
      render: (row) => (
        <span
          className={`px-2 py-0.5 rounded-full font-label-sm ${
            row.stock <= 10
              ? "bg-error-container text-on-error-container"
              : "bg-surface-container-high text-on-surface"
          }`}
        >
          {row.stock} uds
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
              Operación Concesiones
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Panel de Dulcería
            </h1>
          </div>

          <div className="flex flex-wrap gap-space-xs">
            {["Todos", "Pendiente", "En Preparación", "Listo para Entrega"].map(
              (est) => (
                <button
                  key={est}
                  type="button"
                  onClick={() => setFiltroEstado(est)}
                  className={`px-space-md py-1.5 rounded-xl font-label-sm transition-all ${
                    filtroEstado === est
                      ? "bg-primary-container text-on-primary-container"
                      : "bg-surface-container text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {est}
                </button>
              )
            )}
          </div>
        </div>

        {/* Cola de pedidos */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {pedidosFiltrados.map((ord) => (
            <Card
              key={ord.id}
              className="border border-outline-variant/20 flex flex-col justify-between gap-space-md"
            >
              <div>
                <div className="flex items-center justify-between mb-space-xs">
                  <span className="font-label-sm text-secondary">{ord.id}</span>
                  <span className="px-2 py-0.5 rounded-lg bg-surface-container-high font-label-sm text-[11px]">
                    {ord.estado}
                  </span>
                </div>
                <h2 className="font-headline-sm text-on-surface">
                  {ord.cliente}
                </h2>
                <p className="font-body-sm text-on-surface-variant">
                  {ord.origen} • {ord.hora}
                </p>
                <ul className="mt-space-sm space-y-1 text-body-sm text-on-surface">
                  {ord.items.map((it, idx) => (
                    <li key={idx}>
                      {it.cantidad}x {it.nombre}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-space-sm border-t border-outline-variant/15">
                <span className="font-label-lg text-secondary tabular-nums">
                  S/ {ord.total.toFixed(2)}
                </span>
                <Button
                  size="sm"
                  disabled={ord.estado === "Entregado"}
                  onClick={() => avanzarEstado(ord.id)}
                >
                  {ord.estado === "Entregado" ? "Entregado" : "Avanzar"}
                </Button>
              </div>
            </Card>
          ))}
        </section>

        {/* Inventario */}
        <section className="flex flex-col gap-space-md">
          <h2 className="font-headline-md text-on-surface">
            Inventario de Productos
          </h2>
          <DataTable columns={columns} data={PRODUCTOS_DULCERIA} />
        </section>
      </main>
    </div>
  );
}
