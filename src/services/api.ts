const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/v1";
export const CLAVE_SESION= "pasteleria-sesion";

// Error propio: guarda el codigo HTTP y el mensaje que envia el backend
export class ApiError extends Error {
    status: number;

    constructor(status: number, mensaje: string) {
        super(mensaje);
        this.status = status;
    }
}

// Todas las llamadas al backend pasan por aqui
export async function api<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
    const headers = new Headers(opciones.headers);
    if(opciones.body) headers.set("Content-Type", "application/json");

    // Si hay sesion guardada se adjunta el token
    const sesion = localStorage.getItem(CLAVE_SESION);
    if(sesion) headers.set("Authorization", `Bearer ${JSON.parse(sesion).token}`);

    let respuesta: Response;
    try{
        respuesta = await fetch(API_URL + ruta, {...opciones, headers});
    } catch {
        throw new ApiError(0, "No se pudo conectar con el servidor");
    }

    // Token vencido o invalido: se cierra la sesion
    if (respuesta.status === 401 && sesion) {
        localStorage.removeItem(CLAVE_SESION);
        window.location.href = "/login";
    }

    // fetch no falla solo con 4xx o 5xx: hay que revisar "ok"
    if(!respuesta.ok){
        const cuerpo = await respuesta.json().catch(() => null);
        throw new ApiError(respuesta.status, cuerpo?.mensaje ?? "Ocurrio un error inesperado");
    }

    if (respuesta.status === 204) return undefined as T; // DELETE no trae cuerpo
    return respuesta.json() as Promise<T>;
}

// true = datos simulados en localStorage; false = backend real
export const USAR_MOCK = import.meta.env.VITE_USE_MOCK === "true";
