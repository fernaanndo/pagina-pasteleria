import { useState, useEffect } from 'react'
import ListaProductos from '../../components/ListaProductos'
import { listarProductos } from '../../services/productosService'
import { useCarrito } from '../../context/useCarrito'
import type { Producto } from '../../types/producto'

function Productos() {
  const { agregar } = useCarrito()
  const [productos, setProductos] = useState<Producto[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Se ejecuta una vez, al mostrar la página
  useEffect(() => {
    listarProductos()
      .then(setProductos)
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  return (
    <div className="py-4">
      <div className="mb-4">
        <h1>Productos</h1>
        <p>Descubre nuestra variedad de tortas y pasteles.</p>
      </div>
      { cargando && <p>Cargando productos...</p> }
      { error && <div className="alert alert-danger">{error}</div> }
      <ListaProductos productos={productos} onAgregar={(codigo) => agregar(codigo, 1)} />
    </div>
  )
}

export default Productos