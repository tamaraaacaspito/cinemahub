import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Button from "../../components/Button";
import Card from "../../components/Card";
import { apiFetch } from "../../api/client";

const FALLBACK_POSTER =
  "https://placehold.co/400x600/191b22/e2e2eb?text=CinemaHub";

/** Detalle de película con horarios consultados según el identificador de la ruta. */
export default function DetallePelicula() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pelicula, setPelicula] = useState(null);
  const [funciones, setFunciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    // Pide simultáneamente la ficha y las funciones de la película indicada en la URL.
    Promise.all([
      apiFetch(`/peliculas/${id}`),
      apiFetch(`/funciones?peliculaId=${id}`),
    ])
      .then(([pRes, fRes]) => {
        if (!cancelled) {
          setPelicula(pRes.pelicula);
          setFunciones(fRes.funciones || []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Error al cargar película");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar />

      <main className="pt-16">
        {loading ? (
          <div className="py-space-xl text-center text-on-surface-variant">
            Cargando detalle...
          </div>
        ) : error || !pelicula ? (
          <div className="max-w-3xl mx-auto p-space-xl">
            <div className="p-space-lg rounded-xl bg-error-container text-on-error-container">
              {error || "Película no encontrada"}
            </div>
          </div>
        ) : (
          <>
            <section className="relative bg-surface-container-low overflow-hidden border-b border-outline-variant/20">
              <div className="max-w-7xl mx-auto px-space-md lg:px-margin py-space-xl grid grid-cols-1 md:grid-cols-12 gap-space-xl items-start">
                <div className="md:col-span-4 lg:col-span-3">
                  <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-2xl bg-surface-container-lowest">
                    <img
                      src={pelicula.posterUrl || FALLBACK_POSTER}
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
                  </div>

                  <h1 className="font-display-lg-mobile lg:font-display-lg lg:text-display-lg text-display-lg-mobile text-on-surface">
                    {pelicula.titulo}
                  </h1>

                  <p className="font-body-lg text-body-lg text-on-surface/90 max-w-3xl leading-relaxed">
                    {pelicula.sinopsis}
                  </p>

                  <div className="flex flex-wrap gap-space-sm pt-space-xs">
                    {(pelicula.generos || []).map((g) => (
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

            <section className="max-w-7xl mx-auto px-space-md lg:px-margin py-space-xl flex flex-col gap-space-lg">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Horarios Disponibles
                </h2>
                <p className="font-body-md text-on-surface-variant">
                  Selecciona una función para elegir tus butacas.
                </p>
              </div>

              {funciones.length === 0 ? (
                <Card>
                  <p className="text-on-surface-variant">
                    No hay funciones programadas para esta película.
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                  {funciones.map((fn) => {
                    const dt = new Date(fn.horaInicio);
                    const horaStr = dt.toLocaleTimeString("es-PE", {
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                    const fechaStr = dt.toLocaleDateString("es-PE", {
                      day: "2-digit",
                      month: "short",
                    });

                    // Convierte el inicio de la función en fecha y hora locales para la tarjeta.
                    return (
                      <Card
                        key={fn.id}
                        className="flex flex-col justify-between gap-space-md border border-outline-variant/20 hover:border-primary-container/60 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="font-label-sm text-secondary uppercase tracking-wider">
                              {fn.sala?.formato || "2D"}
                            </span>
                            <h3 className="font-headline-sm text-headline-sm text-on-surface mt-1">
                              {fn.sala?.nombre || `Sala ${fn.salaId}`}
                            </h3>
                            <p className="font-body-sm text-on-surface-variant">
                              {fechaStr} • S/ {Number(fn.precio).toFixed(2)} •{" "}
                              {fn.asientosDisponibles ?? ""} libres
                            </p>
                          </div>
                          <div className="px-space-md py-space-xs rounded-xl bg-surface-container-high font-headline-sm text-on-surface tabular-nums">
                            {horaStr}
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
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
