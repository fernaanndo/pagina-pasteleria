import type { TipoUsuario } from "./usuario";

// Datos del usuario que inicio sesion (sin contraseña)
export interface UsuarioSesion {
    run: string;
    nombre: string;
    apellidos: string;
    correo: string;
    tipoUsuario: TipoUsuario;
}

// Lo que se guarda en localStorage: es la respuesta de POST /auth/login
export interface Sesion {
    token: string;
    usuario: UsuarioSesion;
}