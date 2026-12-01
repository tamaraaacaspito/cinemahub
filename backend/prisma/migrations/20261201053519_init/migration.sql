-- CreateEnum
CREATE TYPE "RolUsuario" AS ENUM ('CLIENTE', 'TAQUILLERO', 'DULCERO', 'ADMIN');

-- CreateEnum
CREATE TYPE "EstadoGeneral" AS ENUM ('ACTIVO', 'INACTIVO');

-- CreateEnum
CREATE TYPE "EstadoFuncion" AS ENUM ('PROGRAMADA', 'CANCELADA', 'REPROGRAMADA', 'FINALIZADA');

-- CreateEnum
CREATE TYPE "EstadoAsientoFuncion" AS ENUM ('DISPONIBLE', 'RESERVADO', 'VENDIDO');

-- CreateEnum
CREATE TYPE "TipoPromocion" AS ENUM ('PORCENTAJE', 'MONTO');

-- CreateEnum
CREATE TYPE "EstadoVenta" AS ENUM ('PENDIENTE', 'CONFIRMADA', 'RECHAZADA');

-- CreateEnum
CREATE TYPE "EstadoEntrada" AS ENUM ('VALIDA', 'ANULADA', 'ELEGIBLE_REEMBOLSO');

-- CreateEnum
CREATE TYPE "EstadoReembolso" AS ENUM ('SOLICITADO', 'APROBADO', 'RECHAZADO');

-- CreateTable
CREATE TABLE "usuario" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "rol" "RolUsuario" NOT NULL DEFAULT 'CLIENTE',
    "estado" "EstadoGeneral" NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pelicula" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "sinopsis" TEXT NOT NULL,
    "duracion_min" INTEGER NOT NULL,
    "clasificacion" TEXT NOT NULL,
    "genero" TEXT NOT NULL,
    "poster_url" TEXT,
    "estado" "EstadoGeneral" NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT "pelicula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sala" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "filas" INTEGER NOT NULL,
    "columnas" INTEGER NOT NULL,
    "estado" "EstadoGeneral" NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT "sala_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asiento" (
    "id" SERIAL NOT NULL,
    "sala_id" INTEGER NOT NULL,
    "fila" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,

    CONSTRAINT "asiento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funcion" (
    "id" SERIAL NOT NULL,
    "pelicula_id" INTEGER NOT NULL,
    "sala_id" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora_inicio" TIMESTAMP(3) NOT NULL,
    "hora_fin" TIMESTAMP(3) NOT NULL,
    "precio" DECIMAL(10,2) NOT NULL,
    "estado" "EstadoFuncion" NOT NULL DEFAULT 'PROGRAMADA',

    CONSTRAINT "funcion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asiento_funcion" (
    "id" SERIAL NOT NULL,
    "funcion_id" INTEGER NOT NULL,
    "asiento_id" INTEGER NOT NULL,
    "estado" "EstadoAsientoFuncion" NOT NULL DEFAULT 'DISPONIBLE',
    "reservado_hasta" TIMESTAMP(3),
    "venta_id" INTEGER,

    CONSTRAINT "asiento_funcion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "producto" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "precio" DECIMAL(10,2) NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "estado" "EstadoGeneral" NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT "producto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promocion" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" "TipoPromocion" NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "vigente_desde" TIMESTAMP(3) NOT NULL,
    "vigente_hasta" TIMESTAMP(3) NOT NULL,
    "estado" "EstadoGeneral" NOT NULL DEFAULT 'ACTIVO',

    CONSTRAINT "promocion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venta" (
    "id" SERIAL NOT NULL,
    "vendedor_id" INTEGER,
    "cliente_nombre" TEXT,
    "cliente_doc" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subtotal" DECIMAL(10,2) NOT NULL,
    "descuento" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(10,2) NOT NULL,
    "metodo_pago" TEXT,
    "estado" "EstadoVenta" NOT NULL DEFAULT 'PENDIENTE',
    "promocion_id" INTEGER,

    CONSTRAINT "venta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venta_producto" (
    "venta_id" INTEGER NOT NULL,
    "producto_id" INTEGER NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "precio_unitario" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "venta_producto_pkey" PRIMARY KEY ("venta_id","producto_id")
);

-- CreateTable
CREATE TABLE "entrada" (
    "id" SERIAL NOT NULL,
    "venta_id" INTEGER NOT NULL,
    "funcion_id" INTEGER NOT NULL,
    "asiento_id" INTEGER NOT NULL,
    "codigo" TEXT NOT NULL,
    "estado" "EstadoEntrada" NOT NULL DEFAULT 'VALIDA',

    CONSTRAINT "entrada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comprobante" (
    "id" SERIAL NOT NULL,
    "venta_id" INTEGER NOT NULL,
    "numero" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "comprobante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reembolso" (
    "id" SERIAL NOT NULL,
    "venta_id" INTEGER NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "estado" "EstadoReembolso" NOT NULL DEFAULT 'SOLICITADO',
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reembolso_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "asiento_sala_id_fila_numero_key" ON "asiento"("sala_id", "fila", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "asiento_funcion_funcion_id_asiento_id_key" ON "asiento_funcion"("funcion_id", "asiento_id");

-- CreateIndex
CREATE UNIQUE INDEX "entrada_codigo_key" ON "entrada"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "comprobante_venta_id_key" ON "comprobante"("venta_id");

-- CreateIndex
CREATE UNIQUE INDEX "comprobante_numero_key" ON "comprobante"("numero");

-- AddForeignKey
ALTER TABLE "asiento" ADD CONSTRAINT "asiento_sala_id_fkey" FOREIGN KEY ("sala_id") REFERENCES "sala"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funcion" ADD CONSTRAINT "funcion_pelicula_id_fkey" FOREIGN KEY ("pelicula_id") REFERENCES "pelicula"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funcion" ADD CONSTRAINT "funcion_sala_id_fkey" FOREIGN KEY ("sala_id") REFERENCES "sala"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asiento_funcion" ADD CONSTRAINT "asiento_funcion_funcion_id_fkey" FOREIGN KEY ("funcion_id") REFERENCES "funcion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asiento_funcion" ADD CONSTRAINT "asiento_funcion_asiento_id_fkey" FOREIGN KEY ("asiento_id") REFERENCES "asiento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asiento_funcion" ADD CONSTRAINT "asiento_funcion_venta_id_fkey" FOREIGN KEY ("venta_id") REFERENCES "venta"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta" ADD CONSTRAINT "venta_vendedor_id_fkey" FOREIGN KEY ("vendedor_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta" ADD CONSTRAINT "venta_promocion_id_fkey" FOREIGN KEY ("promocion_id") REFERENCES "promocion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta_producto" ADD CONSTRAINT "venta_producto_venta_id_fkey" FOREIGN KEY ("venta_id") REFERENCES "venta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta_producto" ADD CONSTRAINT "venta_producto_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entrada" ADD CONSTRAINT "entrada_venta_id_fkey" FOREIGN KEY ("venta_id") REFERENCES "venta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entrada" ADD CONSTRAINT "entrada_funcion_id_fkey" FOREIGN KEY ("funcion_id") REFERENCES "funcion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entrada" ADD CONSTRAINT "entrada_asiento_id_fkey" FOREIGN KEY ("asiento_id") REFERENCES "asiento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comprobante" ADD CONSTRAINT "comprobante_venta_id_fkey" FOREIGN KEY ("venta_id") REFERENCES "venta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reembolso" ADD CONSTRAINT "reembolso_venta_id_fkey" FOREIGN KEY ("venta_id") REFERENCES "venta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
