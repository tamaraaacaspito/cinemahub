import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import SlideSidebar from "../../components/SlideSidebar";
import { useAuth } from "../../context/AuthContext";

const ROLE_HOME = {
  ADMIN: "/admin",
  TAQUILLERO: "/taquilla",
  DULCERO: "/dulceria",
  CLIENTE: "/",
};

/** Formulario de ingreso: autentica con el contexto y devuelve a la ruta previa o al inicio del rol. */
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Evita la recarga nativa, presenta el estado de envío y muestra errores de la API.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const usuario = await login(email, password);
      // ProtectedRoute guarda aquí el destino que la persona intentó abrir antes de autenticarse.
      const from = location.state?.from;
      navigate(from || ROLE_HOME[usuario.rol] || "/", { replace: true });
    } catch (err) {
      setError(err.message || "Error al iniciar sesión");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-space-md relative overflow-hidden">
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="fixed top-4 left-4 z-40 w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/30 flex items-center justify-center text-on-surface shadow-lg"
        aria-label="Abrir menú lateral"
      >
        <span className="material-symbols-outlined text-[22px]">menu</span>
      </button>
      <SlideSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-container/15 blur-3xl pointer-events-none" />
      <Card className="w-full max-w-md border border-outline-variant/25 relative z-10">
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
            Iniciar Sesión
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Accede con tu cuenta de CinemaHub.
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
              placeholder="cliente@cinemahub.pe"
              className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary-container"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="font-label-sm text-on-surface-variant"
              >
                Contraseña
              </label>
              <Link
                to="/recuperar"
                className="font-label-sm text-secondary hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary-container"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full mt-space-xs"
          >
            {submitting ? "Ingresando..." : "Ingresar"}
          </Button>
        </form>

        <p className="text-center font-body-sm text-on-surface-variant mt-space-lg">
          ¿No tienes cuenta?{" "}
          <Link
            to="/registro"
            className="text-secondary font-semibold hover:underline"
          >
            Crear cuenta
          </Link>
        </p>
      </Card>
    </div>
  );
}
