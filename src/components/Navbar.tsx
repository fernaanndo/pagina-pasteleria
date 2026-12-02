import { Link, NavLink } from "react-router";
import { useCarrito } from "../context/useCarrito"
import { useAuth } from "../context/useAuth"

const enlaces = [
    { ruta: '/', texto: 'Inicio' },
    { ruta: '/productos', texto: 'Productos' },
    { ruta: '/nosotros', texto: 'Nosotros' },
    { ruta: '/blogs', texto: 'Blogs' },
    { ruta: '/contacto', texto: 'Contacto' },
]

function Navbar() {
    const { cantidadTotal } = useCarrito();
    const { usuario, logout } = useAuth();


    return (
        <header className="site-header">
            <div className="container">
                <nav id="navbar" aria-label="Navegación principal">
                    <Link className="logo" to="/" aria-label="Pastelería 1000 Sabores, inicio">
                        <img className="logo-image" src="/img/logo-tienda.svg" alt="" />
                        <span className="logo-text">Pastelería 1000 Sabores</span>
                    </Link>

                    <ul className="links">
                        {enlaces.map((enlace) => (
                            <li key={enlace.ruta}>
                                <NavLink className="link" to={enlace.ruta} end={enlace.ruta === '/'}>
                                    {enlace.texto}
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <div className="d-flex align-items-center gap-3">
                        <Link className="carrito" to="/carrito" aria-label={`Carrito de compras, ${cantidadTotal} productos`}>
                            <span className="carrito-icon" aria-hidden="true">🛒</span>
                            <span>Carrito (<span aria-live="polite">{cantidadTotal}</span>)</span>
                        </Link>

                        {usuario ? (
                            <>
                                {usuario.tipoUsuario !== 'Cliente' && (
                                    <Link className="link" to={usuario.tipoUsuario === 'Administrador' ? '/admin' : '/admin/productos'}>
                                        Panel
                                    </Link>
                                )}
                                <span className="text-nowrap">Hola, {usuario.nombre}</span>
                                <button type="button" className="btn btn-sm btn-outline-secondary text-nowrap" onClick={logout}>
                                    Cerrar sesión
                                </button>
                            </>
                        ) : (
                            <Link className="link" to="/login">Iniciar sesión</Link>
                        )}
                    </div>
                </nav>
            </div>
        </header>
    )
}

export default Navbar