import React from "react";
import { useNavigate } from "react-router-dom";

const FALLBACK_POSTER =
  "https://placehold.co/400x600/191b22/e2e2eb?text=CinemaHub";

/** Tarjeta de película; permite delegar la selección o navegar a su detalle. */
export default function PeliculaCard({ pelicula, onSelect }) {
  const navigate = useNavigate();

  const handleAction = () => {
    // Si hay callback, el componente padre decide qué hacer; si no, se usa la ruta de detalle.
    if (onSelect) {
      onSelect(pelicula);
    } else {
      navigate(`/pelicula/${pelicula.id}`);
    }
  };

  const formatoBadge =
    pelicula.formato || (pelicula.formatos && pelicula.formatos[0]) || "2D";

  return (
    <article className="group bg-surface-container rounded-xl overflow-hidden shadow-xl flex flex-col transition-all duration-300 hover:-translate-y-1 hover:bg-surface-container-high">
      <div
        onClick={handleAction}
        className="relative aspect-[2/3] w-full overflow-hidden bg-surface-container-lowest cursor-pointer"
      >
        <img
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={pelicula.posterUrl || FALLBACK_POSTER}
          alt={pelicula.titulo}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent opacity-90" />
        <div className="absolute top-space-md left-space-md flex items-center gap-space-xs">
          <span className="bg-surface-container-lowest/85 backdrop-blur-md text-secondary font-label-sm text-label-sm px-space-sm py-space-xs rounded-lg shadow-sm">
            {formatoBadge}
          </span>
        </div>
        <div className="absolute top-space-md right-space-md">
          <span
            className={`bg-surface-container-lowest/85 backdrop-blur-md font-label-sm text-label-sm px-space-sm py-space-xs rounded-lg shadow-sm ${
              pelicula.clasificacion === "APT"
                ? "text-secondary"
                : "text-on-surface"
            }`}
          >
            {pelicula.clasificacion}
          </span>
        </div>
      </div>

      <div className="p-space-md flex flex-col flex-1 justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs min-w-0">
          <h2 className="font-headline-sm text-headline-sm text-on-surface truncate">
            {pelicula.titulo}
          </h2>
          <div className="flex items-center gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
            <span className="flex items-center gap-space-xs shrink-0">
              <span className="material-symbols-outlined text-[16px]">
                schedule
              </span>
              {pelicula.duracionMin} min
            </span>
            <span>•</span>
            <span className="truncate">
              {(pelicula.generos || []).join(", ")}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAction}
          className="w-full bg-primary-container text-on-primary-container font-label-lg text-label-lg py-space-sm px-space-md rounded-xl shadow-md transition-all duration-200 hover:opacity-90 focus:outline-none focus-visible:opacity-85 flex items-center justify-center gap-space-xs"
        >
          <span>Ver funciones</span>
          <span className="material-symbols-outlined text-[18px]">
            arrow_forward
          </span>
        </button>
      </div>
    </article>
  );
}
