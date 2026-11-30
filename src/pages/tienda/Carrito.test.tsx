import { beforeEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import Carrito from './Carrito'
import AuthProvider from '../../context/AuthProvider'
import CarritoProvider from '../../context/CarritoProvider'
import { productos } from '../../data/productos'
import { obtenerProductos } from '../../services/storage'
import { sesionDePrueba } from '../../testUtils'

function renderizar() {
  render(
    <MemoryRouter initialEntries={['/carrito']}>
      <AuthProvider>
        <CarritoProvider>
          <Routes>
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/login" element={<p>Pantalla de login</p>} />
            <Route path="/compra-exitosa" element={<p>Compra registrada</p>} />
          </Routes>
        </CarritoProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function guardarCarrito(items: { codigo: string; cantidad: number }[]) {
  localStorage.setItem('pasteleria-carrito', JSON.stringify(items))
}

describe('Carrito', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('con el carrito vacío muestra el mensaje y deshabilita los botones', async () => {
    renderizar()

    expect(await screen.findByText('Tu carrito está vacío.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Vaciar carrito' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Continuar compra' })).toBeDisabled()
  })

  test('muestra los productos guardados con su total y permite quitarlos', async () => {
    const [p1, p2] = productos
    guardarCarrito([
      { codigo: p1.codigo, cantidad: 2 },
      { codigo: p2.codigo, cantidad: 1 },
    ])
    const user = userEvent.setup()
    renderizar()

    expect(await screen.findAllByRole('listitem')).toHaveLength(2)
    const total = p1.precio * 2 + p2.precio
    expect(screen.getByText(`$${total.toLocaleString('es-CL')}`)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: `Quitar ${p1.nombre} del carrito` }))

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  test('sin sesión, Continuar compra lleva al inicio de sesión', async () => {
    guardarCarrito([{ codigo: productos[0].codigo, cantidad: 1 }])
    const user = userEvent.setup()
    renderizar()

    await screen.findAllByRole('listitem')
    await user.click(screen.getByRole('button', { name: 'Continuar compra' }))

    expect(await screen.findByText('Pantalla de login')).toBeInTheDocument()
  })

  test('con sesión, la compra descuenta el stock y vacía el carrito', async () => {
    const producto = productos[0]
    sesionDePrueba('Cliente')
    guardarCarrito([{ codigo: producto.codigo, cantidad: 2 }])
    const user = userEvent.setup()
    renderizar()

    await screen.findAllByRole('listitem')
    await user.click(screen.getByRole('button', { name: 'Continuar compra' }))

    expect(await screen.findByText('Compra registrada')).toBeInTheDocument()
    expect(obtenerProductos().find((p) => p.codigo === producto.codigo)?.stock).toBe(producto.stock - 2)
    expect(JSON.parse(localStorage.getItem('pasteleria-carrito') ?? '[]')).toEqual([])
  })

  test('si no hay stock suficiente muestra el error y no descuenta nada', async () => {
    const producto = productos[0]
    sesionDePrueba('Cliente')
    guardarCarrito([{ codigo: producto.codigo, cantidad: producto.stock + 1 }])
    const user = userEvent.setup()
    renderizar()

    await screen.findAllByRole('listitem')
    await user.click(screen.getByRole('button', { name: 'Continuar compra' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Stock insuficiente')
    expect(obtenerProductos().find((p) => p.codigo === producto.codigo)?.stock).toBe(producto.stock)
  })
})
