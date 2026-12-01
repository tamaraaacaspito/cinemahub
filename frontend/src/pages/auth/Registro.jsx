import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";

export default function Registro() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-space-md">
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:border-primary-container"
            />
          </div>

          <Button type="submit" size="lg" className="w-full mt-space-xs">
            Registrarme
          </Button>
        </form>

        <p className="text-center font-body-sm text-on-surface-variant mt-space-lg">
          ¿Ya tienes una cuenta?{" "}
          <Link to="/login" className="text-secondary font-semibold hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </Card>
    </div>
  );
}
