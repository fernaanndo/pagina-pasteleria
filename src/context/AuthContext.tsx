import {createContext} from 'react';
import type { UsuarioSesion } from '../types/sesion';

export interface AuthContextValor{
    usuario: UsuarioSesion | null; // null = nadie ha iniciado sesion
    login: (correo: string, password: string) => Promise<UsuarioSesion>;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextValor | null>(null);
