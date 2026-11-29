import { useEffect, useState } from "react"
import { useAuth } from "../../context/useAuth"
import { eliminarProducto, listarProductos } from "../../services/productosService"
import type { Producto } from "../../types/producto"
import { Link } from "react-router"
import TablaProductos from "../../components/TablaProductos"



function AdminProductos() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.tipoUsuario === "Administrador";

  const [listaProductos, setListaProductos] = useState<Producto[]>([])
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listarProductos()
      .then(setListaProductos)
      .catch((e: Error) => setError(e.message))
  }, [])

  async function manejarEliminar(codigo: string) {
    const producto = listaProductos.find((p) => p.codigo === codigo)
    if (!producto) return

    try {
      await eliminarProducto(codigo)
      setListaProductos(await listarProductos())
      setError(null)
      setMensaje(`Producto ${producto.codigo} - ${producto.nombre} eliminado correctamente`)
    } catch(e) {
      setMensaje(null);
      setError(e instanceof Error ? e.message : "No se pudo eliminar el productos")
    }
  }
  return (
    <>
      <section>
        <h1>Productos</h1>
        <p className="texto-secundario">Listado de productos de la tienda</p>
      </section>

      {esAdmin && (
        <section className="mb-3">
          <Link to="/admin/productos/nuevo" className="btn btn-primary">Nuevo Producto</Link>
        </section>
      )}

      <section>
        {mensaje && <div className="alert alert-success" role="alert">{mensaje}</div>}
        { error && <div className="alert alert-danger">{error}</div>}
        <TablaProductos productos={listaProductos} onEliminar={manejarEliminar} soloLectura={!esAdmin} />
      </section>
    </>
  )
}

export default AdminProductos