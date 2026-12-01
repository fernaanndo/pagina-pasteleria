import { useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { CLAVE_SESION } from "../services/api";
import { iniciarSesion } from "../services/authService";
import { tokenVigente } from "../utils/token";
import type { Sesion } from "../types/sesion";

// Recupera la sesion guardada. Si el token vencio o los datos estan dañados, la descarta
function leerSesion(): Sesion | null {
    try {
        const guardada = localStorage.getItem(CLAVE_SESION);
        if (!guardada) return null;

        const sesion = JSON.parse(guardada) as Sesion;
        if (!tokenVigente(sesion.token)) {
            localStorage.removeItem(CLAVE_SESION);
            return null;
        }
        return sesion;
    } catch {
        return null;
    }
}

function AuthProvider({ children }: { children: ReactNode }) {
    // Al apsar la funcion (sin parentesis), React la ejecuta solo en el primer renderizado
    // aus la sesion se restaura al recargar la pagina
    const [sesion, setSesion] = useState<Sesion | null>(leerSesion);

    async function login(correo: string, password: string) {

        const nueva = await iniciarSesion(correo, password);
        localStorage.setItem(CLAVE_SESION, JSON.stringify(nueva));
        setSesion(nueva);
        return nueva.usuario;
    }

    function logout() {
        localStorage.removeItem(CLAVE_SESION);
        setSesion(null);
    }

    const valor = { usuario: sesion?.usuario ?? null, login, logout };

    return <AuthContext value={valor}>{children}</AuthContext>
}

export default AuthProvider;