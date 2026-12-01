import React, { useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Menú lateral compartido: filtra enlaces por rol y se cierra con Escape o al navegar. */
export default function SlideSidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    // Escucha Escape solo mientras el cajón está abierto y retira el listener al cerrarlo.
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-space-md px-space-md py-space-sm rounded-xl transition-all font-label-lg ${
      isActive
        ? "bg-primary-container text-on-primary-container shadow-md"
        : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
    }`;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-surface-container-lowest/75 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel deslizante */}
      <aside
        className={`relative h-full w-72 max-w-[85vw] bg-surface-container-low border-r border-outline-variant/20 shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col">
          <div className="h-16 px-space-lg flex items-center justify-between border-b border-outline-variant/15">
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-space-xs font-headline-md text-on-surface"
            >
              <span className="material-symbols-outlined text-primary-container text-[24px]">
                theaters
              </span>
              <span>
                Cinema<span className="text-primary-container">Hub</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              aria-label="Cerrar menú"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <nav className="p-space-md flex flex-col gap-space-xs">
            <NavLink to="/" end onClick={onClose} className={linkClass}>
              <span className="material-symbols-outlined text-[20px]">movie</span>
              <span>Cartelera</span>
            </NavLink>

            {user && (
              <NavLink to="/mis-entradas" onClick={onClose} className={linkClass}>
                <span className="material-symbols-outlined text-[20px]">
                  confirmation_number
                </span>
                <span>Mis Entradas</span>
              </NavLink>
            )}

            {(user?.rol === "TAQUILLERO" || user?.rol === "ADMIN") && (
              <NavLink to="/taquilla" onClick={onClose} className={linkClass}>
                <span className="material-symbols-outlined text-[20px]">
                  point_of_sale
                </span>
                <span>Taquilla POS</span>
              </NavLink>
            )}

            {(user?.rol === "DULCERO" || user?.rol === "ADMIN") && (
              <NavLink to="/dulceria" onClick={onClose} className={linkClass}>
                <span className="material-symbols-outlined text-[20px]">
                  fastfood
                </span>
                <span>Dulcería</span>
              </NavLink>
            )}

            {user?.rol === "ADMIN" && (
              <>
                <div className="my-space-xs border-t border-outline-variant/15" />
                <span className="px-space-md py-1 font-label-sm text-secondary uppercase tracking-wider">
                  Administración
                </span>
                <NavLink to="/admin" end onClick={onClose} className={linkClass}>
                  <span className="material-symbols-outlined text-[20px]">
                    dashboard
                  </span>
                  <span>Dashboard</span>
                </NavLink>
                <NavLink
                  to="/admin/peliculas"
                  onClick={onClose}
                  className={linkClass}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    theaters
                  </span>
                  <span>Películas</span>
                </NavLink>
                <NavLink
                  to="/admin/funciones"
                  onClick={onClose}
                  className={linkClass}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    calendar_month
                  </span>
                  <span>Funciones y Salas</span>
                </NavLink>
                <NavLink
                  to="/admin/reembolsos"
                  onClick={onClose}
                  className={linkClass}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    currency_exchange
                  </span>
                  <span>Reembolsos</span>
                </NavLink>
              </>
            )}
          </nav>
        </div>

        <div className="p-space-md border-t border-outline-variant/15 flex flex-col gap-space-sm">
          {user ? (
            <>
              <div className="px-space-sm py-space-xs rounded-xl bg-surface-container">
                <p className="font-label-sm text-on-surface truncate">
                  {user.nombre}
                </p>
                <p className="font-body-sm text-secondary text-[11px]">
                  {user.rol}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  logout();
                  navigate("/login");
                }}
                className="w-full py-space-sm rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm transition-colors"
              >
                Cerrar Sesión
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose?.();
                navigate("/login");
              }}
              className="w-full py-space-sm rounded-xl bg-primary-container text-on-primary-container font-label-lg hover:opacity-90 transition-opacity"
            >
              Ingresar
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
