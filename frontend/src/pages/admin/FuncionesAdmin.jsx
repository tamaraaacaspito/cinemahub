import React, { useEffect, useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import DataTable from "../../components/DataTable";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import { apiFetch } from "../../api/client";

/** Administración de funciones: consulta catálogos y permite programar nuevas proyecciones. */
export default function FuncionesAdmin() {
  const [funciones, setFunciones] = useState([]);
  const [peliculas, setPeliculas] = useState([]);
  const [salas, setSalas] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    peliculaId: "",
    salaId: "",
    horaInicio: "2026-12-22T18:00:00-05:00",
    precio: 28,
  });

  const cargar = () => {
    // Se requieren horarios existentes y catálogos de películas/salas para la tabla y el formulario.
    Promise.all([
      apiFetch("/funciones"),
      apiFetch("/peliculas"),
      apiFetch("/salas"),
    ])
      .then(([fRes, pRes, sRes]) => {
        setFunciones(fRes.funciones || []);
        const pList = pRes.peliculas || [];
        const sList = sRes.salas || [];
        setPeliculas(pList);
        setSalas(sList);
        // Preselecciona la primera opción disponible sin reemplazar una selección previa.
        if (pList[0] && sList[0]) {
          setForm((prev) => ({
            ...prev,
            peliculaId: prev.peliculaId || pList[0].id,
            salaId: prev.salaId || sList[0].id,
          }));
        }
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // Los selectores entregan texto; se convierten los identificadores y el precio al tipo numérico esperado.
      await apiFetch("/funciones", {
        method: "POST",
        body: JSON.stringify({
          peliculaId: Number(form.peliculaId),
          salaId: Number(form.salaId),
          horaInicio: form.horaInicio,
          precio: Number(form.precio),
        }),
      });
      setModalOpen(false);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    {
      key: "pelicula",
      label: "Película",
      render: (row) => (
        <span className="font-label-lg">{row.pelicula?.titulo}</span>
      ),
    },
    {
      key: "sala",
      label: "Sala",
      render: (row) => row.sala?.nombre || `Sala ${row.salaId}`,
    },
    {
      key: "horaInicio",
      label: "Inicio",
      render: (row) => new Date(row.horaInicio).toLocaleString("es-PE"),
    },
    {
      key: "precio",
      label: "Precio",
      render: (row) => `S/ ${Number(row.precio).toFixed(2)}`,
    },
    { key: "estado", label: "Estado" },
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

        {error && (
          <div className="px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container">
            {error}
          </div>
        )}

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
              {peliculas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titulo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-label-sm text-on-surface-variant mb-1">
              Sala
            </label>
            <select
              value={form.salaId}
              onChange={(e) => setForm({ ...form, salaId: e.target.value })}
              className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
            >
              {salas.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-space-md">
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                Hora Inicio (ISO)
              </label>
              <input
                value={form.horaInicio}
                onChange={(e) =>
                  setForm({ ...form, horaInicio: e.target.value })
                }
                className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
              />
            </div>
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                Precio (S/)
              </label>
              <input
                type="number"
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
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
