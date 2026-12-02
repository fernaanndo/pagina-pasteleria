import { CLAVE_SESION } from "./services/api";
import { usuarios } from "./data/usuarios";
import type { TipoUsuario } from "./types/usuario";

// Deja una sesión guardada en localStorage, como si ese usuario ya hubiera iniciado sesión.
export function sesionDePrueba(tipo: TipoUsuario) {
  const usuario = usuarios.find((u) => u.tipoUsuario === tipo)!;
  const exp = Math.floor(Date.now() / 1000) + 60 * 60;

  localStorage.setItem(
    CLAVE_SESION,
    JSON.stringify({
      token: `simulado.${btoa(JSON.stringify({ exp }))}.simulado`,
      usuario: {
        run: usuario.run,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        tipoUsuario: usuario.tipoUsuario,
      },
    }),
  );
}
