import React, { useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import DataTable from "../../components/DataTable";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import { PELICULAS } from "../../data/mock";

export default function GestionPeliculas() {
  const [movies, setMovies] = useState(PELICULAS);
  const [modalOpen, setModalOpen] = useState(false);
  const [newMovie, setNewMovie] = useState({
    titulo: "",
    generos: "Acción",
    clasificacion: "+14",
    duracionMin: 120,
    formato: "2D",
  });

  const handleAdd = (e) => {
    e.preventDefault();
    const created = {
      id: `MOV-00${movies.length + 1}`,
      titulo: newMovie.titulo,
      tituloOriginal: newMovie.titulo,
      duracionMin: Number(newMovie.duracionMin),
      generos: newMovie.generos.split(",").map((g) => g.trim()),
      clasificacion: newMovie.clasificacion,
      formato: newMovie.formato,
      formatos: [newMovie.formato],
      idiomas: ["Subtitulada", "Doblada"],
      distribuidora: "Estreno Independiente",
      estreno: "2026-12-10",
      estado: "En Cartelera",
      tarifaBase: 24.0,
      rating: 4.5,
      posterUrl: PELICULAS[0].posterUrl,
    };
    setMovies((prev) => [created, ...prev]);
    setModalOpen(false);
    setNewMovie({
      titulo: "",
      generos: "Acción",
      clasificacion: "+14",
      duracionMin: 120,
      formato: "2D",
    });
  };

  const handleDelete = (id) => {
    setMovies((prev) => prev.filter((m) => m.id !== id));
  };

  const columns = [
    { key: "id", label: "Código ID" },
    {
      key: "titulo",
      label: "Película / Título",
      render: (row) => (
        <div className="flex items-center gap-space-sm">
          <img
            src={row.posterUrl}
            alt={row.titulo}
            className="w-9 h-12 rounded object-cover"
          />
          <div>
            <p className="font-label-lg text-on-surface">{row.titulo}</p>
            <p className="font-body-sm text-on-surface-variant">
              {row.duracionMin} min • {row.formato}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "generos",
      label: "Género / Distribuidora",
      render: (row) => (
        <div>
          <p className="text-on-surface">{row.generos.join(", ")}</p>
          <p className="font-body-sm text-on-surface-variant">
            {row.distribuidora}
          </p>
        </div>
      ),
    },
    {
      key: "clasificacion",
      label: "Clasificación / Tarifa",
      render: (row) => (
        <div>
          <span className="px-2 py-0.5 rounded bg-surface-container-high font-label-sm">
            {row.clasificacion}
          </span>
          <span className="ml-2 text-secondary font-label-sm">
            S/ {row.tarifaBase.toFixed(2)}
          </span>
        </div>
      ),
    },
    {
      key: "estado",
      label: "Estado",
      render: (row) => (
        <span className="px-2.5 py-1 rounded-full bg-secondary/15 text-secondary font-label-sm text-[11px]">
          {row.estado}
        </span>
      ),
    },
    {
      key: "acciones",
      label: "Acciones",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (row) => (
        <Button
          size="sm"
          variant="danger"
          onClick={() => handleDelete(row.id)}
        >
          Eliminar
        </Button>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      <AdminSidebar />

      <main className="flex-1 md:ml-64 lg:ml-72 p-space-md lg:p-space-xl flex flex-col gap-space-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
          <div>
            <span className="font-label-sm text-secondary uppercase tracking-wider">
              Catálogo
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Gestión de Películas
            </h1>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <span className="material-symbols-outlined text-[18px]">add</span>
            Nueva Película
          </Button>
        </div>

        <DataTable columns={columns} data={movies} />
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar Nueva Película"
        subtitle="Completa los datos para agregarla a la cartelera."
      >
        <form onSubmit={handleAdd} className="flex flex-col gap-space-md">
          <div>
            <label className="block font-label-sm text-on-surface-variant mb-1">
              Título
            </label>
            <input
              required
              value={newMovie.titulo}
              onChange={(e) =>
                setNewMovie({ ...newMovie, titulo: e.target.value })
              }
              className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
              placeholder="Ej. Interestelar (Reestreno)"
            />
          </div>
          <div className="grid grid-cols-2 gap-space-md">
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                Géneros
              </label>
              <input
                value={newMovie.generos}
                onChange={(e) =>
                  setNewMovie({ ...newMovie, generos: e.target.value })
                }
                className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
              />
            </div>
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                Duración (min)
              </label>
              <input
                type="number"
                value={newMovie.duracionMin}
                onChange={(e) =>
                  setNewMovie({ ...newMovie, duracionMin: e.target.value })
                }
                className="w-full px-space-md py-2 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface"
              />
            </div>
          </div>
          <div className="flex justify-end gap-space-sm pt-space-sm">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Guardar Película</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
