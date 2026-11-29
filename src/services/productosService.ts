import type { Producto } from "../types/producto";
import { api, ApiError, USAR_MOCK } from "./api";
import * as storage from "./storage";

export async function listarProductos(): Promise<Producto[]> {
  if (USAR_MOCK) return storage.obtenerProductos();
  return api<Producto[]>("/productos");
}

export async function obtenerProducto(codigo: string): Promise<Producto> {
  if (USAR_MOCK) {
    const producto = storage.buscarProductoPorCodigo(codigo);
    if (!producto) throw new ApiError(404, "Producto no encontrado");
    return producto;
  }
  return api<Producto>(`/productos/${codigo}`);
}

export async function crearProducto(producto: Producto): Promise<Producto> {
  if (USAR_MOCK) {
    if (!storage.agregarProducto(producto)) {
      throw new ApiError(409, "Ya existe un producto con ese codigo");
    }
    return producto;
  }
  return api<Producto>("/productos", {
    method: "POST",
    body: JSON.stringify(producto),
  });
}

export async function actualizarProducto(
  producto: Producto,
): Promise<Producto> {
  if (USAR_MOCK) {
    storage.actualizarProducto(producto);
    return producto;
  }
  return api<Producto>(`/productos/${producto.codigo}`, {
    method: "PUT",
    body: JSON.stringify(producto),
  });
}

export async function eliminarProducto(codigo: string): Promise<void> {
    if(USAR_MOCK){
        storage.eliminarProducto(codigo);
        return;
    }
    return api<void>(`/productos/${codigo}`, {method: "DELETE"});
}