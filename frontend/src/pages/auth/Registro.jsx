import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import SlideSidebar from "../../components/SlideSidebar";
import { useAuth } from "../../context/AuthContext";

/** Alta de cuenta de cliente: envía los datos al contexto de autenticación y abre la cartelera. */
export default function Registro() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Registra los datos del formulario y conserva la respuesta de error para mostrarla en pantalla.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(nombre, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Error al registrar la cuenta");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-space-md relative">
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="fixed top-4 left-4 z-40 w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/30 flex items-center justify-center text-on-surface shadow-lg"
        aria-label="Abrir menú lateral"
      >
        <span className="material-symbols-outlined text-[22px]">menu</span>
      </button>
      <SlideSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <Card className="w-full max-w-md border border-outline-variant/25">
        <div className="text-center mb-space-lg">
          <Link
            to="/"
            className="inline-flex items-center gap-space-xs font-headline-md text-headline-md text-on-surface"
          >
            <span className="material-symbols-outlined text-primary-container text-[28px]">
              theaters
            </span>
            <span>
              Cinema<span className="text-primary-container">Hub</span>
            </span>
          </Link>
          <h1 className="font-headline-sm text-headline-sm text-on-surface mt-space-md">
            Crear Cuenta
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Únete al club CinemaHub y acumula puntos en cada compra.
          </p>
        </div>

        {error && (
          <div className="mb-space-md px-space-md py-space-sm rounded-xl bg-error-container text-on-error-container font-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
          <div>
            <label
              htmlFor="nombre"
              className="block font-label-sm text-on-surface-variant mb-1.5"
            >
              Nombre completo
            </label>
            <input
              id="nombre"
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Elena Rojas"
              className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary-container"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block font-label-sm text-on-surface-variant mb-1.5"
            >
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary-container"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block font-label-sm text-on-surface-variant mb-1.5"
            >
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary-container"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full mt-space-xs"
          >
            {submitting ? "Registrando..." : "Registrarme"}
          </Button>
        </form>

        <p className="text-center font-body-sm text-on-surface-variant mt-space-lg">
          ¿Ya tienes una cuenta?{" "}
          <Link
            to="/login"
            className="text-secondary font-semibold hover:underline"
          >
            Iniciar sesión
          </Link>
        </p>
      </Card>
    </div>
  );
}
