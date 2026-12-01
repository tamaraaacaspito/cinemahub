import React, { useEffect, useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import Card from "../../components/Card";
import Button from "../../components/Button";
import DataTable from "../../components/DataTable";
import { apiFetch } from "../../api/client";

/** Consola de dulcería: muestra pedidos y existencias, y confirma la entrega de cada pedido. */
export default function PanelDulceria() {
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState("");

  const cargar = () => {
    // Pedidos activos e inventario se cargan en paralelo para las dos secciones del panel.
    Promise.all([apiFetch("/dulceria/pedidos"), apiFetch("/productos")])
      .then(([pedRes, prodRes]) => {
        setPedidos(pedRes.pedidos || []);
        setProductos(prodRes.productos || []);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  const marcarEntregado = async (ventaId) => {
    try {
      // Marca el pedido de la venta como entregado y vuelve a obtener sus datos actualizados.
      await apiFetch(`/dulceria/pedidos/${ventaId}/entregar`, {
        method: "PATCH",
      });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    { key: "nombre", label: "Producto" },
    { key: "categoria", label: "Categoría" },
    {
      key: "precio",
      label: "Precio",
      render: (row) => (
        <span className="tabular-nums">S/ {Number(row.precio).toFixed(2)}</span>
      ),
    },
    {
      key: "stock",
      label: "Stock",
      render: (row) => (
        <span className="px-2 py-0.5 rounded-full font-label-sm bg-surface-container-high">
          {row.stock} uds
        </span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 lg:ml-72 p-space-md lg:p-space-xl flex flex-col gap-space-xl">
        <div>
          <span className="font-label-sm text-secondary uppercase tracking-wider">
            Operación Concesiones
          </span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            Panel de Dulcería
          </h1>
        </div>

        {error && (
          <div className="px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {pedidos.length === 0 ? (
            <Card>
              <p className="text-on-surface-variant">
                No hay pedidos pendientes en dulcería.
              </p>
            </Card>
          ) : (
            pedidos.map((ord) => (
              <Card
                key={ord.ventaId}
                className="border border-outline-variant/20 flex flex-col justify-between gap-space-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-sm text-secondary">
                      Venta #{ord.ventaId}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-surface-container-high font-label-sm text-[11px]">
                      {ord.estadoEntrega}
                    </span>
                  </div>
                  <h2 className="font-headline-sm text-on-surface">
                    {ord.cliente || "Cliente"}
                  </h2>
                  <ul className="mt-space-sm space-y-1 text-body-sm text-on-surface">
                    {(ord.productos || []).map((it, idx) => (
                      <li key={idx}>
                        {it.cantidad}x {it.nombre}
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  size="sm"
                  disabled={ord.estadoEntrega === "ENTREGADO"}
                  onClick={() => marcarEntregado(ord.ventaId)}
                >
                  {ord.estadoEntrega === "ENTREGADO"
                    ? "Entregado"
                    : "Marcar Entregado"}
                </Button>
              </Card>
            ))
          )}
        </section>

        <section className="flex flex-col gap-space-md">
          <h2 className="font-headline-md text-on-surface">
            Inventario de Productos
          </h2>
          <DataTable columns={columns} data={productos} />
        </section>
      </main>
    </div>
  );
}
