import { Link, Navigate, useLocation } from "react-router";
import ResumenBoleta from "../../components/ResumenBoleta";
import type { Boleta } from "../../types/boleta";

function CompraExitosa() {
    // La boleta llega desde el carrito, dentro del "state" de la navegacion
    const boleta = (useLocation().state as { boleta?: Boleta } | null)?.boleta;

    // Si alguien entra directo por la URL, no hay boleta que mostrar
    if (!boleta) return <Navigate to="/" replace />

    return (
        <div className="py-4">
            <h1>¡Gracias por tu compra!</h1>
            <p>Tu pedido quedó registrado.</p>
            <ResumenBoleta boleta={boleta} />
            <Link to="/productos" className="btn btn-primary">Seguir comprando</Link>
        </div>
    );
}

export default CompraExitosa;