/** Agrupa las rutas de cada modulo bajo el prefijo comun de la API. */
import { Router } from "express";
import { authRouter } from "../modules/auth/auth.routes";
import { dulceriaRouter } from "../modules/dulceria/dulceria.routes";
import { funcionesRouter } from "../modules/funciones/funciones.routes";
import { peliculasRouter } from "../modules/peliculas/peliculas.routes";
import { productosRouter } from "../modules/productos/productos.routes";
import { promocionesRouter } from "../modules/promociones/promociones.routes";
import { reembolsosRouter } from "../modules/reembolsos/reembolsos.routes";
import { reservasRouter } from "../modules/reservas/reservas.routes";
import { salasRouter } from "../modules/salas/salas.routes";
import { usuariosRouter } from "../modules/usuarios/usuarios.routes";
import { ventasRouter } from "../modules/ventas/ventas.routes";

// Router del modulo: los middlewares se ejecutan en el orden declarado antes del controlador.
export const apiRouter = Router();
apiRouter.get("/", (_req, res) => {
    res.json({ nombre: "Cinemahub API", version: "1.0.0", estado: "ok", docs: "docs/openapi.yaml" });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/peliculas", peliculasRouter);
apiRouter.use("/salas", salasRouter);
apiRouter.use("/funciones", funcionesRouter);
apiRouter.use("/funciones", reservasRouter);
apiRouter.use("/productos", productosRouter);
apiRouter.use("/promociones", promocionesRouter);
apiRouter.use("/dulceria", dulceriaRouter);
apiRouter.use("/ventas", ventasRouter);
apiRouter.use("/reembolsos", reembolsosRouter);
apiRouter.use("/usuarios", usuariosRouter);
