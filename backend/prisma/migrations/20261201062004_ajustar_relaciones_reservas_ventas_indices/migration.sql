/*
  Warnings:

  - The `metodo_pago` column on the `venta` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('EFECTIVO', 'TARJETA', 'YAPE');

-- CreateEnum
CREATE TYPE "EstadoEntrega" AS ENUM ('PENDIENTE', 'ENTREGADO');

-- AlterTable
ALTER TABLE "asiento_funcion" ADD COLUMN     "reservado_por_id" INTEGER;

-- AlterTable
ALTER TABLE "venta" ADD COLUMN     "cliente_id" INTEGER,
DROP COLUMN "metodo_pago",
ADD COLUMN     "metodo_pago" "MetodoPago";

-- AlterTable
ALTER TABLE "venta_producto" ADD COLUMN     "estado_entrega" "EstadoEntrega" NOT NULL DEFAULT 'PENDIENTE';

-- CreateIndex
CREATE INDEX "asiento_funcion_estado_reservado_hasta_idx" ON "asiento_funcion"("estado", "reservado_hasta");

-- CreateIndex
CREATE INDEX "funcion_sala_id_hora_inicio_idx" ON "funcion"("sala_id", "hora_inicio");

-- AddForeignKey
ALTER TABLE "asiento_funcion" ADD CONSTRAINT "asiento_funcion_reservado_por_id_fkey" FOREIGN KEY ("reservado_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta" ADD CONSTRAINT "venta_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
