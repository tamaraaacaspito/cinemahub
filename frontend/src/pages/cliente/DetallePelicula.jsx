import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Button from "../../components/Button";
import Card from "../../components/Card";
import { FUNCIONES, PELICULAS } from "../../data/mock";

export default function DetallePelicula() {
  const { id } = useParams();
  const navigate = useNavigate();

  const pelicula = useMemo(
    () => PELICULAS.find((m) => m.id === id) || PELICULAS[0],
    [id]
  );

  const funcionesPelicula = useMemo(() => {
    const list = FUNCIONES.filter((f) => f.peliculaId === pelicula.id);
    return list.length > 0 ? list : FUNCIONES.slice(0, 3);
  }, [pelicula.id]);

  const [selectedFecha, setSelectedFecha] = useState("Hoy");

  const funcionesFiltradas = funcionesPelicula.filter(
    (f) => f.fecha === selectedFecha || selectedFecha === "Todas"
  );

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar />

      <main className="pt-16">
        {/* Hero Backdrop */}
        <section className="relative bg-surface-container-low overflow-hidden border-b border-outline-variant/20">
          <div className="max-w-7xl mx-auto px-space-md lg:px-margin py-space-xl grid grid-cols-1 md:grid-cols-12 gap-space-xl items-start">
            <div className="md:col-span-4 lg:col-span-3">
              <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-2xl bg-surface-container-lowest">
                <img
                  src={pelicula.posterUrl}
                  alt={pelicula.titulo}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-8 lg:col-span-9 flex flex-col gap-space-md">
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="px-space-sm py-1 rounded-lg bg-primary-container text-on-primary-container font-label-sm">
                  {pelicula.estado}
                </span>
                <span className="px-space-sm py-1 rounded-lg bg-surface-container-high text-secondary font-label-sm">
                  {pelicula.clasificacion}
                </span>
                <span className="px-space-sm py-1 rounded-lg bg-surface-container-high text-on-surface font-label-sm">
                  {pelicula.duracionMin} min
                </span>
                <span className="flex items-center gap-1 text-secondary font-label-sm">
                  <span className="material-symbols-outlined text-[16px]">
                    star
                  </span>
                  {pelicula.rating}
                </span>
              </div>

              <div>
                <h1 className="font-display-lg-mobile lg:font-display-lg lg:text-display-lg text-display-lg-mobile text-on-surface">
                  {pelicula.titulo}
                </h1>
                <p className="font-body-md text-on-surface-variant mt-1">
                  {pelicula.tituloOriginal} • Dirigida por {pelicula.director}
                </p>
              </div>

              <p className="font-body-lg text-body-lg text-on-surface/90 max-w-3xl leading-relaxed">
                {pelicula.sinopsis}
              </p>

              <div className="flex flex-wrap gap-space-sm pt-space-xs">
                {pelicula.generos.map((g) => (
                  <span
                    key={g}
                    className="px-space-md py-1 rounded-full bg-surface-container border border-outline-variant/30 font-label-sm text-on-surface-variant"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Horarios y Salas */}
        <section className="max-w-7xl mx-auto px-space-md lg:px-margin py-space-xl flex flex-col gap-space-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Horarios Disponibles
              </h2>
              <p className="font-body-md text-on-surface-variant">
                Selecciona una función para elegir tus butacas.
              </p>
            </div>
            <div className="flex items-center gap-space-xs p-1 rounded-xl bg-surface-container">
              {["Hoy", "Mañana", "Todas"].map((dia) => (
                <button
                  key={dia}
                  type="button"
                  onClick={() => setSelectedFecha(dia)}
                  className={`px-space-md py-space-xs rounded-lg font-label-sm transition-all ${
                    selectedFecha === dia
                      ? "bg-secondary text-on-secondary"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {dia}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {(funcionesFiltradas.length > 0
              ? funcionesFiltradas
              : funcionesPelicula
            ).map((fn) => (
              <Card
                key={fn.id}
                className="flex flex-col justify-between gap-space-md border border-outline-variant/20 hover:border-primary-container/60 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-label-sm text-secondary uppercase tracking-wider">
                      {fn.formato} • {fn.idioma}
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mt-1">
                      {fn.salaNombre}
                    </h3>
                    <p className="font-body-sm text-on-surface-variant">
                      {fn.fecha} • Desde S/ {fn.precioGeneral.toFixed(2)}
                    </p>
                  </div>
                  <div className="px-space-md py-space-xs rounded-xl bg-surface-container-high font-headline-sm text-on-surface tabular-nums">
                    {fn.hora}
                  </div>
                </div>

                <Button
                  onClick={() => navigate(`/asientos/${fn.id}`)}
                  className="w-full"
                >
                  <span>Elegir Asientos</span>
                  <span className="material-symbols-outlined text-[18px]">
                    event_seat
                  </span>
                </Button>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
