import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import SlideSidebar from "./SlideSidebar";

const ADMIN_LINKS = [
  { to: "/admin", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/admin/peliculas", label: "Películas", icon: "theaters" },
  { to: "/admin/funciones", label: "Funciones y Salas", icon: "calendar_month" },
  { to: "/admin/reembolsos", label: "Reembolsos", icon: "currency_exchange" },
  { to: "/dulceria", label: "Panel Dulcería", icon: "fastfood" },
  { to: "/taquilla", label: "Taquilla POS", icon: "point_of_sale" },
];

/** Navegación administrativa: muestra el menú fijo y el cajón móvil reutilizable. */
export default function AdminSidebar() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/30 flex items-center justify-center text-on-surface shadow-lg"
        aria-label="Abrir menú lateral"
      >
        <span className="material-symbols-outlined text-[22px]">menu</span>
      </button>
      <SlideSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <aside className="fixed left-0 top-0 h-full w-64 lg:w-72 bg-surface-container-low z-40 hidden md:flex flex-col justify-between border-r border-outline-variant/20">
      <div className="flex flex-col">
        <div className="h-16 px-space-lg flex items-center gap-space-sm border-b border-outline-variant/15">
          <Link to="/" className="flex items-center gap-space-sm">
            <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center shadow-[0_4px_16px_rgba(229,9,20,0.35)]">
              <span className="material-symbols-outlined text-on-primary-container text-[22px]">
                movie
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight leading-none">
                CINEMAHUB
              </span>
              <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase">
                Management
              </span>
            </div>
          </Link>
        </div>

        <div className="px-space-md py-space-md">
          <nav className="flex flex-col gap-space-xs">
            {ADMIN_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-space-md px-space-md py-space-sm rounded-xl transition-all ${
                    isActive
                      ? "bg-primary-container text-on-primary-container font-semibold shadow-md"
                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`
                }
              >
                <span className="material-symbols-outlined text-[20px]">
                  {item.icon}
                </span>
                <span className="font-label-lg text-label-lg">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <div className="p-space-md border-t border-outline-variant/15 flex flex-col gap-space-sm">
        <div className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-xl bg-surface-container">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-on-secondary font-bold text-xs">
            RL
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label-sm text-label-sm text-on-surface truncate">
              Ricardo Luna
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
              Administrador
            </span>
          </div>
        </div>
        <Link
          to="/"
          className="flex items-center justify-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">
            open_in_new
          </span>
          Ir a Cartelera Cliente
        </Link>
      </div>
    </aside>
    </>
  );
}
