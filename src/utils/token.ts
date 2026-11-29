// Un JWT tiene tres partes separadas por puntos: cabecera.datos.firma
// La parte del medio es el JSON en base64 y trae "exp" que es la fecha de vencimiento en segundos
export function tokenVigente(token: string) : boolean{
    try {
        const datos = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const { exp } = JSON.parse(atob(datos));
        return typeof exp === "number" && exp * 1000 > Date.now();
    } catch {
        return false; // token mal formado
    }
}