/** Inicia el servidor HTTP y el proceso periodico que limpia las reservas vencidas. */
import { app } from "./app";
import { env } from "./config/env";
import { iniciarLiberadorDeReservas } from "./lib/liberadorReservas";

app.listen(env.PORT, () => {
  console.log(`API de Cinemahub en http://localhost:${env.PORT}/api/v1`);
});

iniciarLiberadorDeReservas();
