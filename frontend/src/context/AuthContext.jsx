import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, getStoredToken, setStoredToken } from "../api/client";

const AuthContext = createContext(null);

/** Comparte usuario y acciones de autenticación con todas las rutas de la aplicación. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    // Comprueba el token al iniciar o cambiar la sesión; la bandera evita actualizar tras desmontar.
    apiFetch("/auth/me")
      .then((res) => {
        if (!cancelled) setUser(res.usuario);
      })
      .catch(() => {
        if (!cancelled) {
          setStoredToken("");
          setToken("");
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Inicia sesión, persiste el token y actualiza el usuario en el contexto.
  const login = async (email, password) => {
    const res = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    setToken(res.token);
    setUser(res.usuario);
    return res.usuario;
  };

  // Registra la cuenta y establece de inmediato la sesión devuelta por la API.
  const register = async (nombre, email, password) => {
    const res = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ nombre, email, password }),
    });
    setStoredToken(res.token);
    setToken(res.token);
    setUser(res.usuario);
    return res.usuario;
  };

  // Limpia tanto el almacenamiento persistente como el estado en memoria.
  const logout = () => {
    setStoredToken("");
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Hook de acceso al contexto; falla pronto si se usa fuera de AuthProvider. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
