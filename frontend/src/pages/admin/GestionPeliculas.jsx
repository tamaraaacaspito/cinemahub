import React, { useEffect, useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import DataTable from "../../components/DataTable";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import { apiFetch } from "../../api/client";

/** Catálogo administrativo: lista películas, crea registros y alterna su disponibilidad. */
export default function GestionPeliculas() {
  const [movies, setMovies] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [newMovie, setNewMovie] = useState({
    titulo: "",
    sinopsis: "",
    generos: "Acción",
    clasificacion: "+14",
    duracionMin: 120,
  });

  const cargar = () => {
    // El filtro TODOS permite administrar tanto películas activas como inactivas.
    apiFetch("/peliculas?estado=TODOS")
      .then((res) => setMovies(res.peliculas || []))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // Separa la lista de géneros escrita por comas antes de enviar el registro a la API.
      await apiFetch("/peliculas", {
        method: "POST",
        body: JSON.stringify({
          titulo: newMovie.titulo,
          sinopsis: newMovie.sinopsis || `Sinopsis de ${newMovie.titulo}`,
          duracionMin: Number(newMovie.duracionMin),
          clasificacion: newMovie.clasificacion,
          generos: newMovie.generos.split(",").map((g) => g.trim()),
        }),
      });
      setModalOpen(false);
      setNewMovie({
        titulo: "",
        sinopsis: "",
        generos: "Acción",
        clasificacion: "+14",
        duracionMin: 120,
      });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleEstado = async (row) => {
    try {
      // Cambia únicamente entre los estados activo e inactivo y vuelve a consultar el catálogo.
      const nuevoEstado = row.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO";
      await apiFetch(`/peliculas/${row.id}/estado`, {
        method: "PATCH",
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    {
      key: "titulo",
      label: "Película",
      render: (row) => (
        <div>
          <p className="font-label-lg text-on-surface">{row.titulo}</p>
          <p className="font-body-sm text-on-surface-variant">
            {row.duracionMin} min • {(row.generos || []).join(", ")}
          </p>
        </div>
      ),
    },
    { key: "clasificacion", label: "Clasificación" },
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
        <Button size="sm" variant="surface" onClick={() => toggleEstado(row)}>
          {row.estado === "ACTIVO" ? "Desactivar" : "Activar"}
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

        {error && (
          <div className="px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container">
            {error}
          </div>
        )}

        <DataTable columns={columns} data={movies} />
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar Nueva Película"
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
            />
          </div>
          <div className="grid grid-cols-2 gap-space-md">
            <div>
              <label className="block font-label-sm text-on-surface-variant mb-1">
                Géneros (separados por coma)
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
