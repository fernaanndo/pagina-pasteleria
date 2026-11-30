import { useState, useEffect } from "react"
import { eliminarUsuario, listarUsuarios } from "../../services/usuariosService"
import type { Usuario } from "../../types/usuario"
import { Link } from "react-router"
import TablaUsuarios from "../../components/TablaUsuarios"



function AdminUsuarios() {
  const [listaUsuarios, setListaUsuarios] = useState<Usuario[]>([])
  const [error, setError] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState<string | null>(null)

  useEffect(() => {
    listarUsuarios()
      .then(setListaUsuarios)
      .catch((e: Error) => setError(e.message))
  }, [])

  async function manejarEliminar(run: string) {
    const usuario = listaUsuarios.find((u) => u.run === run)
    if (!usuario) return

    try{
      await eliminarUsuario(run)
      setListaUsuarios(await listarUsuarios())
      setError(null)
      setMensaje(`Usuario ${usuario.run} - ${usuario.nombre} ${usuario.apellidos} eliminado`)
    } catch(e) {
      setMensaje(null);
      setError(e instanceof Error ? e.message : "No se pudo eliminar el usuario")
    }
  }

  return (
    <>
      <section>
        <h1>Usuarios</h1>
        <p className="texto-secundario">Listado de usuarios de la tienda</p>
      </section>

      <section className="mb-3">
        <Link to="/admin/usuarios/nuevo" className="btn btn-primary">Nuevo Usuario</Link>
      </section>

      <section>
        {mensaje && <div className="alert alert-success" role="alert">{mensaje}</div>}
        { error && <div className="alert alert-danger">{error}</div>}
        <TablaUsuarios usuarios={listaUsuarios} onEliminar={manejarEliminar} />
      </section>
    </>
  )
}

export default AdminUsuarios