import React, { useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import DataTable from "../../components/DataTable";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import { FUNCIONES, PELICULAS, SALAS } from "../../data/mock";

export default function FuncionesAdmin() {
  const [funciones, setFunciones] = useState(FUNCIONES);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    peliculaId: PELICULAS[0].id,
    salaId: SALAS[0].id,
    fecha: "Hoy",
    hora: "20:00",
    idioma: "Subtitulada",
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const sala = SALAS.find((s) => s.id === form.salaId) || SALAS[0];
    const nueva = {
      id: `FUN-${100 + funciones.length + 1}`,
      peliculaId: form.peliculaId,
      salaId: sala.id,
      salaNombre: sala.nombre,
      fecha: form.fecha,
      hora: form.hora,
      formato: sala.tipo,
      idioma: form.idioma,
      precioGeneral: 28.0,
      precioVip: 42.0,
      ocupados: [],
    };
    setFunciones((prev) => [nueva, ...prev]);
    setModalOpen(false);
  };

  const columns = [
    { key: "id", label: "ID Función" },
    {
      key: "peliculaId",
      label: "Película",
      render: (row) => {
        const mov = PELICULAS.find((p) => p.id === row.peliculaId);
        return <span className="font-label-lg">{mov?.titulo || row.peliculaId}</span>;
      },
    },
    { key: "salaNombre", label: "Sala" },
    {
      key: "hora",
      label: "Fecha y Hora",
      render: (row) => `${row.fecha} • ${row.hora}`,
    },
    {
      key: "formato",
      label: "Formato / Idioma",
      render: (row) => `${row.formato} (${row.idioma})`,
    },
    {
      key: "ocupados",
      label: "Ocupados",
      render: (row) => `${row.ocupados.length} butacas`,
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 lg:ml-72 p-space-md lg:p-space-xl flex flex-col gap-space-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
          <div>
            <span className="font-label-sm text-secondary uppercase tracking-wider">
              Programación
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Funciones y Salas
            </h1>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <span className="material-symbols-outlined text-[18px]">add</span>
            Programar Función
          </Button>
        </div>

        <DataTable columns={columns} data={funciones} />
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Programar Nueva Función"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-space-md">
          <div>
            <label className="block font-label-sm text-on-surface-variant mb-1">
              Película
            </label>
            <select
              value={form.peliculaId}
              onChange={(e) => setForm({ ...form, peliculaId: e.target.value })}
              className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
            >
              {PELICULAS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titulo}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-space-md">
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                Sala
              </label>
              <select
                value={form.salaId}
                onChange={(e) => setForm({ ...form, salaId: e.target.value })}
                className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
              >
                {SALAS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                Hora
              </label>
              <input
                type="time"
                value={form.hora}
                onChange={(e) => setForm({ ...form, hora: e.target.value })}
                className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
              />
            </div>
          </div>

          <div className="flex justify-end gap-space-sm pt-space-sm">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Crear Función</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
