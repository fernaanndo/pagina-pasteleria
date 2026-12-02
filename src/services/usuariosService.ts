import type { Usuario } from "../types/usuario";
import { api, ApiError, USAR_MOCK } from "./api";
import * as storage from "./storage";

// Igual que el backend: los usuarios se devuelven sin contraseña
function sinPassword(usuario: Usuario): Usuario {
    return {...usuario, password: undefined};
}

export async function listarUsuarios(): Promise<Usuario[]> {
    if (USAR_MOCK) return storage.obtenerUsuarios().map(sinPassword);
    return api<Usuario[]>("/usuarios");
}

export async function obtenerUsuario(run: string): Promise<Usuario> {
    if (USAR_MOCK) {
        const usuario = storage.buscarUsuarioPorRun(run);
        if(!usuario) throw new ApiError(404, "Usuario no encontrado");
        return sinPassword(usuario);
    }
    return api<Usuario>(`/usuarios/${run}`);
}

export async function crearUsuario(usuario: Usuario): Promise<void> {
    if (USAR_MOCK) {
        if(!storage.agregarUsuario(usuario)){
            throw new ApiError(409, "Ya existe un usuario con RUN o correo");
        }
        return;
    }
    await api("/usuarios", {
        method: "POST",
        body: JSON.stringify(usuario),
    });
}

export async function actualizarUsuario(usuario: Usuario): Promise<void> {
    if (USAR_MOCK) {
        // Contraseña vacia = se conserva la anterior, igual que en el backend
        const anterior = storage.buscarUsuarioPorRun(usuario.run);
        storage.actualizarUsuario({...usuario, password: usuario.password || anterior?.password});
        return;
    }
    return api(`/usuarios/${usuario.run}`, {
        method: "PUT",
        body: JSON.stringify(usuario),
    });
}

export async function eliminarUsuario(run: string): Promise<void> {
    if( USAR_MOCK){
        storage.eliminarUsuario(run);
        return;
    }
    return api(`/usuarios/${run}`, {method: "DELETE"});
}