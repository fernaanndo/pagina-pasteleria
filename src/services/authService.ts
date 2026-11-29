import type { Sesion } from "../types/sesion";
import type { Usuario } from "../types/usuario";
import { api, ApiError, USAR_MOCK } from "./api";
import * as storage from "./storage";

// El registro publico no envia tipoUsuario: el backend siempre crea un Cliente
export type DatosRegistro = Omit<Usuario, "tipoUsuario">;

export async function iniciarSesion(
  correo: string,
  password: string,
): Promise<Sesion> {
  if (USAR_MOCK) {
    const usuario = storage
      .obtenerUsuarios()
      .find(
        (u) =>
          u.correo.trim().toLocaleLowerCase() === correo.toLocaleLowerCase() &&
          u.password === password,
      );
    if (!usuario) throw new ApiError(401, "Correo o contraseña incorrectos");

    // Token falso con la misma forma de un JWTm para que el vencimiento funcione igual: dura 1 hora
    const exp = Math.floor(Date.now() / 1000) + 60 * 60;
    return {
      token: `simulado.${btoa(JSON.stringify({ exp }))}.simulado`,
      usuario: {
        run: usuario.run,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        tipoUsuario: usuario.tipoUsuario,
      },
    };
  }
  return api<Sesion>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ correo, password }),
  });
}

export async function registrarUsuario(datos: DatosRegistro): Promise<void> {
  if (USAR_MOCK) {
    if (
      !storage.agregarUsuario({
        ...datos,
        tipoUsuario: "Cliente",
      })
    ) {
      throw new ApiError(409, "Ya existe un usuario con RUN o correo");
    }
    return;
  }
  await api<void>("/auth/registro", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}
