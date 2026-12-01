/** Configura Express, los middlewares globales, la comprobacion de salud y el montaje de rutas de la API. */
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middlewares/errorHandler";
import { apiRouter } from "./routes";

export const app = express();

app.use(cors({ origin: env.FRONTEND_URL }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ estado: "ok" });
});

app.use("/api/v1", apiRouter);

app.use(notFound);
app.use(errorHandler);
