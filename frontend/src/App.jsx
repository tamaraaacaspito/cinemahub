import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Cliente
import Cartelera from "./pages/cliente/Cartelera";
import DetallePelicula from "./pages/cliente/DetallePelicula";
import Asientos from "./pages/cliente/Asientos";
import Resumen from "./pages/cliente/Resumen";
import MisEntradas from "./pages/cliente/MisEntradas";

// Auth
import Login from "./pages/auth/Login";
import Registro from "./pages/auth/Registro";
import RecuperarContrasenia from "./pages/auth/RecuperarContrasenia";

// Taquilla y Dulcería
import TaquillaPOS from "./pages/taquilla/TaquillaPOS";
import PanelDulceria from "./pages/dulceria/PanelDulceria";

// Admin
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import GestionPeliculas from "./pages/admin/GestionPeliculas";
import FuncionesAdmin from "./pages/admin/FuncionesAdmin";
import GestionReembolso from "./pages/admin/GestionReembolso";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* El proveedor mantiene la sesión en todas las pantallas; BrowserRouter habilita las rutas de la SPA. */}
        {/* Las rutas públicas quedan abiertas; ProtectedRoute valida sesión y rol en las áreas restringidas. */}
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/" element={<Cartelera />} />
          <Route path="/pelicula/:id" element={<DetallePelicula />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/recuperar" element={<RecuperarContrasenia />} />

          {/* Rutas Autenticadas (Cliente / Taquillero / Admin) */}
          <Route
            path="/asientos/:funcionId"
            element={
              <ProtectedRoute roles={["CLIENTE", "TAQUILLERO", "ADMIN"]}>
                <Asientos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resumen"
            element={
              <ProtectedRoute roles={["CLIENTE", "TAQUILLERO", "ADMIN"]}>
                <Resumen />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-entradas"
            element={
              <ProtectedRoute roles={["CLIENTE", "TAQUILLERO", "ADMIN"]}>
                <MisEntradas />
              </ProtectedRoute>
            }
          />

          {/* Rutas Operación */}
          <Route
            path="/taquilla"
            element={
              <ProtectedRoute roles={["TAQUILLERO", "ADMIN"]}>
                <TaquillaPOS />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dulceria"
            element={
              <ProtectedRoute roles={["DULCERO", "ADMIN"]}>
                <PanelDulceria />
              </ProtectedRoute>
            }
          />

          {/* Rutas Administración */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <DashboardAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/peliculas"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <GestionPeliculas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/funciones"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <FuncionesAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reembolsos"
            element={
              <ProtectedRoute roles={["ADMIN"]}>
                <GestionReembolso />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
