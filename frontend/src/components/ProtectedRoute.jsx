import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Protege una ruta: espera la sesión, redirige a quien no inició sesión y verifica roles permitidos. */
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center">
        <span className="font-label-lg text-on-surface-variant">
          Verificando sesión...
        </span>
      </div>
    );
  }

  if (!user) {
    // Conserva la ruta solicitada para permitir volver a ella después del ingreso.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.rol)) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col items-center justify-center p-space-md text-center gap-space-md">
        <span className="material-symbols-outlined text-error text-[48px]">
          gpp_bad
        </span>
        <h1 className="font-headline-md text-on-surface">Acceso denegado</h1>
        <p className="font-body-md text-on-surface-variant max-w-md">
          Tu rol actual (<strong>{user.rol}</strong>) no tiene permiso para
          acceder a esta sección.
        </p>
        <a
          href="/"
          className="px-space-md py-space-sm rounded-xl bg-primary-container text-on-primary-container font-label-lg"
        >
          Volver a Cartelera
        </a>
      </div>
    );
  }

  return children;
}
