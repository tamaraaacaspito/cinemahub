import React, { useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import SlideSidebar from "../../components/SlideSidebar";

/** Pantalla de recuperación; actualmente confirma la solicitud de forma local como flujo de demostración. */
export default function RecuperarContrasenia() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Evita el envío del navegador y cambia a la confirmación visual con el correo ingresado.
  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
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
          <span className="material-symbols-outlined text-secondary text-[40px]">
            lock_reset
          </span>
          <h1 className="font-headline-sm text-headline-sm text-on-surface mt-space-sm">
            Recuperar Contraseña
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Ingresa tu correo y te enviaremos un enlace de restablecimiento.
          </p>
        </div>

        {sent ? (
          <div className="p-space-md rounded-xl bg-secondary/15 border border-secondary/30 text-center">
            <p className="font-label-lg text-secondary">
              Enlace enviado a {email}
            </p>
            <p className="font-body-sm text-on-surface-variant mt-1">
              Revisa tu bandeja de entrada o spam.
            </p>
          </div>
        ) : (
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
                placeholder="tu@correo.com"
                className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary-container"
              />
            </div>
            <Button type="submit" size="lg" className="w-full">
              Enviar Instrucciones
            </Button>
          </form>
        )}

        <div className="text-center mt-space-lg">
          <Link
            to="/login"
            className="font-label-sm text-on-surface-variant hover:text-on-surface"
          >
            ← Volver a Iniciar Sesión
          </Link>
        </div>
      </Card>
    </div>
  );
}
