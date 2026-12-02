import type { Boleta } from "../types/boleta";
import type { ItemCarrito } from "../types/carrito";
import type { Sesion } from "../types/sesion";
import { api, ApiError, CLAVE_SESION, USAR_MOCK } from "./api";
import * as storage from "./storage";

const CLAVE_BOLETAS = "pasteleria-boletas";

function boletasGuardadas(): Boleta[] {
    return JSON.parse(localStorage.getItem(CLAVE_BOLETAS) ?? "[]") as Boleta[];
}

// Simula lo que hace el backend: valida stock, lo descuenta y guarda la boleta
function crearBoletaSimulada(items: ItemCarrito[]): Boleta {
  const sesion = localStorage.getItem(CLAVE_SESION);
  if (!sesion)
    throw new ApiError(401, "Debes iniciar sesion para realizar esta accion");
  const { usuario } = JSON.parse(sesion) as Sesion;

  const productos = storage.obtenerProductos();

  // Primero se valida todo, solo si todo esta bien se descuenta (todo o ndad)
  const detalles = items.map((item) => {
    const producto = productos.find((p) => p.codigo === item.codigo);
    if (!producto)
      throw new ApiError(400, `El producto ${item.codigo} no existe`);
    if (producto.stock < item.cantidad) {
      throw new ApiError(
        409,
        `Stock insuficiente para ${producto.nombre}: quedan ${producto.stock} unidades`,
      );
    }
    return {
      codigo: producto.codigo,
      nombre: producto.nombre,
      cantidad: item.cantidad,
      precioUnitario: producto.precio,
      subtotal: producto.precio * item.cantidad,
    };
  });

  storage.guardarProductos(
    productos.map((p) => {
      const item = items.find((i) => i.codigo === p.codigo);
      return item ? { ...p, stock: p.stock - item.cantidad } : p;
    }),
  );

  const anteriores = boletasGuardadas();
  const boleta: Boleta = {
    id: anteriores.length + 1,
    fecha: new Date().toISOString(),
    total: detalles.reduce((suma, d) => suma + d.subtotal, 0),
    usuario: { run: usuario.run, nombre: usuario.nombre, apellidos: usuario.apellidos, correo: usuario.correo },
    detalles,
  };
  localStorage.setItem(CLAVE_BOLETAS, JSON.stringify([...anteriores, boleta]));
  return boleta;
}

export async function crearBoleta(items: ItemCarrito[]): Promise<Boleta> {
    if (USAR_MOCK) return crearBoletaSimulada(items);
    // Solo se envian codigos y cnatidades: los precios los pone el backend
    return api<Boleta>("/boletas", { method: "POST", body: JSON.stringify({items}) });
}

export async function listarBoletas(): Promise<Boleta[]> {
    if (USAR_MOCK) return boletasGuardadas().reverse(); // La mas reciente primero
    return api<Boleta[]>("/boletas");
}

export async function obtenerBoleta(id: number): Promise<Boleta> {
    if (USAR_MOCK) {
        const boleta = boletasGuardadas().find((b) => b.id === id);
        if(!boleta) throw new ApiError(404, `No existe la boleta ${id}`);
        return boleta;
    }
    return api<Boleta>(`/boletas/${id}`);
}


