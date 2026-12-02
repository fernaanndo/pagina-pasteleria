import { beforeEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Navbar from './Navbar'
import AuthProvider from '../context/AuthProvider'
import CarritoProvider from '../context/CarritoProvider'
import { productos } from '../data/productos'
import { sesionDePrueba } from '../testUtils'

function renderizarEn(ruta: string) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <AuthProvider>
        <CarritoProvider>
          <Navbar />
        </CarritoProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Navbar', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('muestra la cantidad de productos del carrito', () => {
    localStorage.setItem('pasteleria-carrito', JSON.stringify([{ codigo: productos[0].codigo, cantidad: 3 }]))
    renderizarEn('/')

    expect(screen.getByRole('link', { name: 'Carrito de compras, 3 productos' })).toBeInTheDocument()
  })

  test('marca como activo solo el enlace de la página actual', () => {
    renderizarEn('/productos/TC001')

    expect(screen.getByRole('link', { name: 'Productos' })).toHaveClass('active')
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveClass('active')
  })

  test('sin sesión ofrece iniciar sesión y no muestra el panel', () => {
    renderizarEn('/')

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('link', { name: 'Panel' })).not.toBeInTheDocument()
  })

  test('con sesión de cliente muestra su nombre, sin acceso al panel', () => {
    sesionDePrueba('Cliente')
    renderizarEn('/')

    expect(screen.getByText('Hola, María')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Panel' })).not.toBeInTheDocument()
  })

  test('el administrador ve el enlace al panel y puede cerrar sesión', async () => {
    const user = userEvent.setup()
    sesionDePrueba('Administrador')
    renderizarEn('/')

    expect(screen.getByRole('link', { name: 'Panel' })).toHaveAttribute('href', '/admin')

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(localStorage.getItem('pasteleria-sesion')).toBeNull()
  })
})
