/*
  Warnings:

  - You are about to drop the column `genero` on the `pelicula` table. All the data in the column will be lost.
  - The `metodo_pago` column on the `venta` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('EFECTIVO', 'TARJETA', 'YAPE');

-- CreateEnum
CREATE TYPE "EstadoEntrega" AS ENUM ('PENDIENTE', 'ENTREGADO');

-- AlterTable
ALTER TABLE "asiento_funcion" ADD COLUMN     "reservado_por_id" INTEGER;

-- AlterTable
ALTER TABLE "pelicula" DROP COLUMN "genero",
ADD COLUMN     "generos" TEXT[];

-- AlterTable
ALTER TABLE "sala" ADD COLUMN     "formato" TEXT NOT NULL DEFAULT '2D';

-- AlterTable
ALTER TABLE "venta" ADD COLUMN     "cliente_id" INTEGER,
DROP COLUMN "metodo_pago",
ADD COLUMN     "metodo_pago" "MetodoPago";

-- AlterTable
ALTER TABLE "venta_producto" ADD COLUMN     "entregado_en" TIMESTAMP(3),
ADD COLUMN     "estado_entrega" "EstadoEntrega" NOT NULL DEFAULT 'PENDIENTE';

-- CreateIndex
CREATE INDEX "asiento_funcion_estado_reservado_hasta_idx" ON "asiento_funcion"("estado", "reservado_hasta");

-- CreateIndex
CREATE INDEX "entrada_venta_id_idx" ON "entrada"("venta_id");

-- CreateIndex
CREATE INDEX "entrada_funcion_id_idx" ON "entrada"("funcion_id");

-- CreateIndex
CREATE INDEX "funcion_sala_id_hora_inicio_idx" ON "funcion"("sala_id", "hora_inicio");

-- CreateIndex
CREATE INDEX "funcion_fecha_pelicula_id_idx" ON "funcion"("fecha", "pelicula_id");

-- CreateIndex
CREATE INDEX "venta_cliente_id_idx" ON "venta"("cliente_id");

-- CreateIndex
CREATE INDEX "venta_vendedor_id_idx" ON "venta"("vendedor_id");

-- CreateIndex
CREATE INDEX "venta_estado_idx" ON "venta"("estado");

-- CreateIndex
CREATE INDEX "venta_producto_estado_entrega_idx" ON "venta_producto"("estado_entrega");

-- AddForeignKey
ALTER TABLE "asiento_funcion" ADD CONSTRAINT "asiento_funcion_reservado_por_id_fkey" FOREIGN KEY ("reservado_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta" ADD CONSTRAINT "venta_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
