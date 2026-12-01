import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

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
    <BrowserRouter>
      <Routes>
        {/* Rutas Cliente */}
        <Route path="/" element={<Cartelera />} />
        <Route path="/pelicula/:id" element={<DetallePelicula />} />
        <Route path="/asientos/:funcionId" element={<Asientos />} />
        <Route path="/resumen" element={<Resumen />} />
        <Route path="/mis-entradas" element={<MisEntradas />} />

        {/* Rutas Autenticación */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<RecuperarContrasenia />} />

        {/* Rutas Operación (Taquilla & Dulcería) */}
        <Route path="/taquilla" element={<TaquillaPOS />} />
        <Route path="/dulceria" element={<PanelDulceria />} />

        {/* Rutas Administración */}
        <Route path="/admin" element={<DashboardAdmin />} />
        <Route path="/admin/peliculas" element={<GestionPeliculas />} />
        <Route path="/admin/funciones" element={<FuncionesAdmin />} />
        <Route path="/admin/reembolsos" element={<GestionReembolso />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
