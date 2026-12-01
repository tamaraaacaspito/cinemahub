import React, { useMemo, useState } from "react";
import Navbar from "../../components/Navbar";
import PeliculaCard from "../../components/PeliculaCard";
import { PELICULAS } from "../../data/mock";

const GENEROS = [
  "Todos",
  "Acción",
  "Ciencia Ficción",
  "Animación",
  "Drama",
  "Terror",
  "Comedia",
];

const FORMATOS = ["Todos", "IMAX", "XD", "2D"];

export default function Cartelera() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenero, setSelectedGenero] = useState("Todos");
  const [selectedFormato, setSelectedFormato] = useState("Todos");
  const [tab, setTab] = useState("En Cartelera");

  const filteredMovies = useMemo(() => {
    return PELICULAS.filter((movie) => {
      const matchesTab =
        tab === "Todas" ? true : movie.estado === tab;
      const matchesSearch = movie.titulo
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesGenero =
        selectedGenero === "Todos" || movie.generos.includes(selectedGenero);
      const matchesFormato =
        selectedFormato === "Todos" ||
        movie.formatos.includes(selectedFormato);

      return matchesTab && matchesSearch && matchesGenero && matchesFormato;
    });
  }, [searchQuery, selectedGenero, selectedFormato, tab]);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="w-full pt-16">
        {/* Editorial Top Filter & Context Bar */}
        <section className="w-full px-space-md lg:px-margin py-space-xl bg-surface-container-low relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary-container/10 blur-3xl pointer-events-none" />
          <div className="max-w-7xl mx-auto flex flex-col gap-space-lg relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">
                  Lima • Salas IMAX &amp; 2D
                </span>
                <h1 className="font-headline-lg text-headline-lg text-on-surface">
                  Cartelera de Cine
                </h1>
              </div>

              <div className="flex items-center gap-space-xs p-1 rounded-xl bg-surface-container">
                {["En Cartelera", "Próximo Estreno"].map((estado) => (
                  <button
                    key={estado}
                    type="button"
                    onClick={() => setTab(estado)}
                    className={`px-space-md py-space-xs rounded-lg font-label-lg text-label-lg transition-all ${
                      tab === estado
                        ? "bg-primary-container text-on-primary-container shadow-sm"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {estado}
                  </button>
                ))}
              </div>
            </div>

            {/* Genre & Format Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
              <div className="flex flex-wrap items-center gap-space-xs">
                {GENEROS.map((genero) => (
                  <button
                    key={genero}
                    type="button"
                    onClick={() => setSelectedGenero(genero)}
                    className={`px-space-md py-1.5 rounded-full font-label-sm text-label-sm transition-all ${
                      selectedGenero === genero
                        ? "bg-secondary text-on-secondary shadow-sm"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                    }`}
                  >
                    {genero}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-space-xs">
                <span className="font-label-sm text-label-sm text-on-surface-variant mr-1">
                  Formato:
                </span>
                {FORMATOS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setSelectedFormato(fmt)}
                    className={`px-space-sm py-1 rounded-lg font-label-sm text-label-sm transition-all ${
                      selectedFormato === fmt
                        ? "bg-surface-container-highest text-on-surface border border-secondary/60"
                        : "bg-surface-container text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Movie Grid */}
        <section className="max-w-7xl mx-auto px-space-md lg:px-margin py-space-xl">
          {filteredMovies.length === 0 ? (
            <div className="bg-surface-container rounded-xl p-space-xl text-center">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant mb-space-sm">
                movie_off
              </span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                No se encontraron películas
              </h2>
              <p className="font-body-md text-on-surface-variant mt-1">
                Prueba ajustando el buscador o los filtros de género y formato.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
              {filteredMovies.map((pelicula) => (
                <PeliculaCard key={pelicula.id} pelicula={pelicula} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
