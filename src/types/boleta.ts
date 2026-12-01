export interface DetalleBoleta {
    codigo: string;
    nombre: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
}

// Igual a la respuesta de POST /boletas y GET /boletas del backend
export interface Boleta {
    id: number;
    fecha: string;
    total: number;
    usuario: { run: string; nombre: string; apellidos: string; correo: string;};
    detalles: DetalleBoleta[];
}