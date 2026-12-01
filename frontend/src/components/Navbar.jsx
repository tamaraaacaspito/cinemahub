import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SlideSidebar from "./SlideSidebar";

/** Barra principal: búsqueda opcional, enlaces según rol y controles de sesión. */
export default function Navbar({ searchQuery = "", onSearchChange }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "bg-primary-container text-on-primary-container font-bold rounded-lg px-space-sm py-space-xs transition-colors"
      : "font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors px-space-sm py-space-xs";

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-40 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.25)] border-b border-outline-variant/15">
        <div className="h-16 w-full px-space-md lg:px-margin flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-sm lg:gap-space-lg">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="w-9 h-9 rounded-xl bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors"
              aria-label="Abrir menú lateral"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <Link
            to="/"
            className="flex items-center gap-space-xs font-headline-md text-headline-md text-on-surface tracking-tight"
          >
            <span className="material-symbols-outlined text-primary-container text-[26px]">
              theaters
            </span>
            <span>
              Cinema<span className="text-primary-container">Hub</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-space-sm">
            <NavLink to="/" end className={navLinkClass}>
              Cartelera
            </NavLink>
            {user && (
              <NavLink to="/mis-entradas" className={navLinkClass}>
                Mis Entradas
              </NavLink>
            )}
            {(user?.rol === "TAQUILLERO" || user?.rol === "ADMIN") && (
              <NavLink to="/taquilla" className={navLinkClass}>
                Taquilla POS
              </NavLink>
            )}
            {(user?.rol === "DULCERO" || user?.rol === "ADMIN") && (
              <NavLink to="/dulceria" className={navLinkClass}>
                Dulcería
              </NavLink>
            )}
            {user?.rol === "ADMIN" && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {onSearchChange && (
          <div className="hidden md:flex items-center flex-1 max-w-md bg-surface-container rounded-xl px-space-md h-10 border border-outline-variant/20">
            <span className="material-symbols-outlined text-on-surface-variant mr-space-sm text-[20px]">
              search
            </span>
            <input
              className="bg-transparent w-full font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none"
              placeholder="Buscar película..."
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        )}

        <div className="flex items-center gap-space-sm">
          {user ? (
            <>
              <div className="hidden sm:flex flex-col text-right mr-1">
                <span className="font-label-sm text-on-surface leading-tight">
                  {user.nombre}
                </span>
                <span className="font-body-sm text-secondary text-[11px] leading-tight">
                  {user.rol}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="px-space-md py-space-xs rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm transition-colors"
              >
                Salir
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="bg-primary-container text-on-primary-container font-label-lg text-label-lg px-space-md py-space-sm rounded-xl hover:opacity-90 transition-opacity"
            >
              Ingresar
            </button>
          )}
        </div>
      </div>
    </header>
    <SlideSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
