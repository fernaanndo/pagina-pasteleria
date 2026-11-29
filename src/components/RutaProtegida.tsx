import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/useAuth";
import type { TipoUsuario } from "../types/usuario";

interface RutaProtegidaProps {
    roles: TipoUsuario[]; // roles que pueden entrar
}

// Envuelve un grupo de rutas: solo las muestra si hay sesion y el rol esta permitido
function RutaProtegida({ roles }: RutaProtegidaProps) {
    const { usuario } = useAuth();

    // Sin sesion: al login
    if(!usuario) return <Navigate to="/login" replace />

    // Con sesion pero sin permiso: a su pagina de inicio segun el rol
    if(!roles.includes(usuario.tipoUsuario)) {
        const inicio = usuario.tipoUsuario === "Vendedor" ? "/admin/productos" : "/";
        return <Navigate to={inicio} replace />
    }

    return <Outlet />
}

export default RutaProtegida;