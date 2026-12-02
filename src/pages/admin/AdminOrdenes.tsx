import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import ResumenBoleta from "../../components/ResumenBoleta";
import { listarBoletas, obtenerBoleta } from "../../services/boletasService";
import type { Boleta } from "../../types/boleta";

export function AdminOrdenes() {
    const [boletas, setBoletas] = useState<Boleta[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        listarBoletas()
            .then(setBoletas)
            .catch((e: Error) => setError(e.message));
    }, []);

    return (
        <>
            <section>
                <h1>Órdenes</h1>
                <p className="texto-secundario">Compras registradas en la tienda</p>
            </section>

            <section>
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {!error && boletas.length === 0 && <p>Todavía no hay órdenes.</p>}

                <div className="table-responsive">
                    <table className="table table-striped table-hover align-middle">
                        <thead>
                            <tr>
                                <th>N°</th>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>Total</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {boletas.map((boleta) => (
                                <tr key={boleta.id}>
                                    <td>{boleta.id}</td>
                                    <td>{new Date(boleta.fecha).toLocaleString("es-CL")}</td>
                                    <td>{boleta.usuario.nombre} {boleta.usuario.apellidos}</td>
                                    <td>${boleta.total.toLocaleString("es-CL")}</td>
                                    <td>
                                        <Link to={`/admin/ordenes/${boleta.id}`} className="btn btn-sm btn-secondary">Ver</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}

export function DetalleOrden() {
    const { id } = useParams();
    const [boleta, setBoleta] = useState<Boleta | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        obtenerBoleta(Number(id))
            .then(setBoleta)
            .catch((e: Error) => setError(e.message));
    }, [id]);

    return (
        <>
            <section>
                <h1>Detalle de la orden</h1>
                <Link to="/admin/ordenes">← Volver a órdenes</Link>
            </section>

            <section className="mt-3">
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {!error && !boleta && <p>Cargando orden...</p>}
                {boleta && <ResumenBoleta boleta={boleta} />}
            </section>
        </>
    )

}