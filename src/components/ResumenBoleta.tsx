import type { Boleta } from "../types/boleta";

function ResumenBoleta({boleta}: {boleta: Boleta}) {
  return (
     <>
      <p className="mb-1"><strong>Boleta N° {boleta.id}</strong></p>
      <p className="mb-1">Fecha: {new Date(boleta.fecha).toLocaleString("es-CL")}</p>
      <p>Cliente: {boleta.usuario.nombre} {boleta.usuario.apellidos} ({boleta.usuario.correo})</p>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {boleta.detalles.map((detalle) => (
              <tr key={detalle.codigo}>
                <td>{detalle.codigo}</td>
                <td>{detalle.nombre}</td>
                <td>{detalle.cantidad}</td>
                <td>${detalle.precioUnitario.toLocaleString("es-CL")}</td>
                <td>${detalle.subtotal.toLocaleString("es-CL")}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={4} className="text-end">Total</th>
              <th>${boleta.total.toLocaleString("es-CL")}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  )
}

export default ResumenBoleta