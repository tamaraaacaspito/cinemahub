/// <reference types="node" />
import { PrismaClient, RolUsuario } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const FILAS = "ABCDEFGHIJ";
const LIMPIEZA_MIN = 30; // RN-17

// Borra los datos en orden inverso a las relaciones para poder reconstruir el escenario de demostración.
async function limpiar() {
    // Orden inverso a las dependencias. SOLO para desarrollo.
    await prisma.reembolso.deleteMany();
    await prisma.comprobante.deleteMany();
    await prisma.entrada.deleteMany();
    await prisma.ventaProducto.deleteMany();
    await prisma.asientoFuncion.deleteMany();
    await prisma.venta.deleteMany();
    await prisma.funcion.deleteMany();
    await prisma.asiento.deleteMany();
    await prisma.sala.deleteMany();
    await prisma.producto.deleteMany();
    await prisma.promocion.deleteMany();
    await prisma.pelicula.deleteMany();
    await prisma.usuario.deleteMany();
}

// Crea cuentas de ejemplo para probar cada rol; todas usan la misma clave de desarrollo.
async function crearUsuarios() {
    const clave = await bcrypt.hash("Cinemahub123!", 10); // contraseña de desarrollo
    const datos: { nombre: string; email: string; rol: RolUsuario }[] = [
        { nombre: "Administrador", email: "admin@cinemahub.pe", rol: "ADMIN" },
        { nombre: "Taquillero Demo", email: "taquilla@cinemahub.pe", rol: "TAQUILLERO" },
        { nombre: "Dulcero Demo", email: "dulceria@cinemahub.pe", rol: "DULCERO" },
        { nombre: "Cliente Demo", email: "cliente@cinemahub.pe", rol: "CLIENTE" },
    ];
    for (const u of datos) {
        await prisma.usuario.create({ data: { ...u, passwordHash: clave } });
    }
}

// Crea salas y genera una fila por cada asiento indicado en sus dimensiones.
async function crearSalas() {
    const definiciones = [
        { nombre: "Sala 1 IMAX", formato: "IMAX", filas: 10, columnas: 12 },
        { nombre: "Sala 2", formato: "2D", filas: 8, columnas: 10 },
        { nombre: "Sala 3", formato: "2D", filas: 8, columnas: 10 },
    ];
    const salas = [];
    for (const d of definiciones) {
        const sala = await prisma.sala.create({ data: d });
        const asientos = [];
        for (let f = 0; f < d.filas; f++) {
            const fila = FILAS[f];
            if (!fila) continue;
            for (let n = 1; n <= d.columnas; n++) {
                asientos.push({ salaId: sala.id, fila, numero: n });
            }
        }
        await prisma.asiento.createMany({ data: asientos });
        salas.push(sala);
    }
    return salas;
}

// Inserta películas de demostración y devuelve un mapa que facilita asociarlas a funciones.
async function crearPeliculas() {
    const datos = [
        { titulo: "Duna: Parte Dos", duracionMin: 166, clasificacion: "+14", generos: ["Ciencia Ficción", "Acción"] },
        { titulo: "Intensamente 2", duracionMin: 96, clasificacion: "APT", generos: ["Animación"] },
        { titulo: "Gladiador II", duracionMin: 148, clasificacion: "+14", generos: ["Acción", "Drama"] },
        { titulo: "Alien: Romulus", duracionMin: 119, clasificacion: "+18", generos: ["Terror", "Ciencia Ficción"] },
        { titulo: "Deadpool & Wolverine", duracionMin: 128, clasificacion: "+18", generos: ["Acción"] },
        { titulo: "Robot Salvaje", duracionMin: 102, clasificacion: "APT", generos: ["Animación", "Ciencia Ficción"] },
        { titulo: "Cónclave", duracionMin: 120, clasificacion: "+14", generos: ["Drama"] },
        { titulo: "La Sustancia", duracionMin: 140, clasificacion: "+18", generos: ["Terror", "Drama"] },
    ];
    const mapa = new Map<string, { id: number; duracionMin: number }>();
    for (const d of datos) {
        const p = await prisma.pelicula.create({
            data: { ...d, sinopsis: `Sinopsis de ${d.titulo} (dato de prueba).`, posterUrl: null },
        });
        mapa.set(d.titulo, { id: p.id, duracionMin: p.duracionMin });
    }
    return mapa;
}

// Carga un inventario inicial para probar el flujo de compra de dulcería.
async function crearProductos() {
    await prisma.producto.createMany({
        data: [
            { nombre: "Canchita grande", categoria: "Snacks", precio: 18.5, stock: 100 },
            { nombre: "Canchita mediana", categoria: "Snacks", precio: 14.5, stock: 100 },
            { nombre: "Gaseosa grande", categoria: "Bebidas", precio: 12, stock: 150 },
            { nombre: "Agua mineral", categoria: "Bebidas", precio: 6, stock: 80 },
            { nombre: "Nachos con queso", categoria: "Snacks", precio: 15, stock: 60 },
            { nombre: "Combo pareja", categoria: "Combos", precio: 42, stock: 40 },
        ],
    });
}

// Crea promociones activas durante los próximos tres meses para probar ambos tipos de descuento.
async function crearPromociones() {
    const desde = new Date();
    const hasta = new Date();
    hasta.setMonth(hasta.getMonth() + 3);
    await prisma.promocion.createMany({
        data: [
            { nombre: "Martes 2x1 (10%)", tipo: "PORCENTAJE", valor: 10, vigenteDesde: desde, vigenteHasta: hasta },
            { nombre: "Descuento S/ 5", tipo: "MONTO", valor: 5, vigenteDesde: desde, vigenteHasta: hasta },
        ],
    });
}

// Crea una función y sus filas de asiento_funcion (una por asiento de la sala).
// El intervalo incluye el tiempo de limpieza para que las funciones de una sala no se solapen.
async function crearFuncion(opts: {
    peliculaId: number;
    duracionMin: number;
    salaId: number;
    diaOffset: number;
    hora: string; // "HH:MM"
    precio: number;
}) {
    const [hh = 0, mm = 0] = opts.hora.split(":").map(Number);
    const inicio = new Date();
    inicio.setDate(inicio.getDate() + opts.diaOffset);
    inicio.setHours(hh, mm, 0, 0);
    const fin = new Date(inicio.getTime() + (opts.duracionMin + LIMPIEZA_MIN) * 60_000);
    const fecha = new Date(inicio);
    fecha.setHours(0, 0, 0, 0);

    const funcion = await prisma.funcion.create({
        data: {
            peliculaId: opts.peliculaId,
            salaId: opts.salaId,
            fecha,
            horaInicio: inicio,
            horaFin: fin,
            precio: opts.precio,
        },
    });
    const asientos = await prisma.asiento.findMany({ where: { salaId: opts.salaId }, select: { id: true } });
    await prisma.asientoFuncion.createMany({
        data: asientos.map((a) => ({ funcionId: funcion.id, asientoId: a.id })),
    });
}

// Programa varias películas en salas y horarios concretos; falla pronto si falta una sala o película.
async function crearFunciones(salas: { id: number }[], peliculas: Map<string, { id: number; duracionMin: number }>) {
    const [s1, s2, s3] = salas;
    if (!s1 || !s2 || !s3) {
        throw new Error("Se requieren al menos 3 salas para crear las funciones.");
    }
    const p = (t: string) => {
        const peli = peliculas.get(t);
        if (!peli) throw new Error(`Película no encontrada en seed: ${t}`);
        return peli;
    };
    // Horarios elegidos para que no se crucen dentro de cada sala (incluye +30 min)
    const plan = [
        { titulo: "Duna: Parte Dos", sala: s1, hora: "15:00", precio: 28 },
        { titulo: "Gladiador II", sala: s1, hora: "19:00", precio: 28 },
        { titulo: "Intensamente 2", sala: s2, hora: "14:00", precio: 18 },
        { titulo: "Robot Salvaje", sala: s2, hora: "17:00", precio: 18 },
        { titulo: "Deadpool & Wolverine", sala: s2, hora: "20:00", precio: 20 },
        { titulo: "Alien: Romulus", sala: s3, hora: "15:00", precio: 20 },
        { titulo: "La Sustancia", sala: s3, hora: "18:00", precio: 20 },
        { titulo: "Cónclave", sala: s3, hora: "21:00", precio: 20 },
    ];
    for (const diaOffset of [0, 1]) {
        for (const f of plan) {
            await crearFuncion({
                peliculaId: p(f.titulo).id,
                duracionMin: p(f.titulo).duracionMin,
                salaId: f.sala.id,
                diaOffset,
                hora: f.hora,
                precio: f.precio,
            });
        }
    }
}

// Orquesta el seed completo. Se bloquea en producción porque empieza borrando los datos existentes.
async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("El seed borra datos: no se ejecuta en producción.");
    }
    await limpiar();
    await crearUsuarios();
    const salas = await crearSalas();
    const peliculas = await crearPeliculas();
    await crearProductos();
    await crearPromociones();
    await crearFunciones(salas, peliculas);
    console.log("Seed completado.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
