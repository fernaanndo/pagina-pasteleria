import { Link, useNavigate } from "react-router"
import { useCarrito } from "../../context/useCarrito"
import { useEffect, useState } from "react"
import { listarProductos } from "../../services/productosService"
import type { Producto } from "../../types/producto"
import { armarLineas, calcularTotal } from "../../utils/carrito"
import ItemCarrito from "../../components/ItemCarrito"
import ResumenCarrito from "../../components/ResumenCarrito"
import { useAuth } from "../../context/useAuth"
import { crearBoleta } from "../../services/boletasService"


function Carrito() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [errorCompra, setErrorCompra] = useState('');
  const [comprando, setComprando] = useState(false);

  async function comprar() {
    // Comprar exige sesion: sin ella envia al login
    if(!usuario) {
      navigate("/login");
      return;
    }
    setComprando(true);
    setErrorCompra('');
    try{
      const boleta = await crearBoleta(
        lineas.map((linea) => ({ codigo: linea.producto.codigo, cantidad: linea.cantidad })),
      )
      vaciar();
      navigate("/compra-exitosa", { state: { boleta } });
    } catch (e) {
      // Por ejemplo: "Stock insuficiente para Torta...: quedan 2 unidades"
      setErrorCompra(e instanceof Error ? e.message : "No se pudo completar la compra");
    } finally {
      setComprando(false);
    }
  }


  const { items, cambiarCantidad, quitar, vaciar } = useCarrito()

  const [productos, setProductos] = useState<Producto[]>([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    listarProductos()
      .then(setProductos)
      .catch(() => setProductos([]))
      .finally(() => setCargando(false))
  }, [])

  const lineas = armarLineas(items, productos)
  const total = calcularTotal(lineas)
  const vacio = !cargando && lineas.length === 0

  return (
    <div className="cart-page">
      <h1>Mi carrito de compras</h1>
      {errorCompra && <div className="alert alert-danger" role="alert">{errorCompra}</div>}

      <div className="cart-layout">
        <section className="cart-section" aria-label="Productos del carrito">
          {vacio && (
            <>
              <p>Tu carrito está vacío.</p>
              <Link to="/productos" className="back-to-products">← Regresar a productos</Link>
            </>
          )}

          <ul className="cart-items" aria-live="polite">
            {lineas.map((linea) => (
              <ItemCarrito key={linea.producto.codigo} item={linea} onCambiarCantidad={cambiarCantidad} onEliminar={quitar} />
            ))}
          </ul>

          <button className="clear-cart" type="button" disabled={vacio} onClick={vaciar}>
            Vaciar carrito
          </button>
        </section>

        <ResumenCarrito total={total} onComprar={comprar} deshabilitado={vacio || cargando || comprando} />
      </div>
    </div>
  )
}

export default Carrito