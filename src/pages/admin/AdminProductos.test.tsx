import { beforeEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import AdminProductos from './AdminProductos'
import AuthProvider from '../../context/AuthProvider'
import { productos } from '../../data/productos'
import { sesionDePrueba } from '../../testUtils'

function renderizar() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <AdminProductos />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('AdminProductos', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('al eliminar un producto lo quita de la tabla y muestra un mensaje', async () => {
    const user = userEvent.setup()
    sesionDePrueba('Administrador')
    renderizar()

    // findBy espera a que la lista termine de cargar (el encabezado de la tabla existe desde antes)
    const botones = await screen.findAllByRole('button', { name: 'Eliminar' })
    const filasAntes = screen.getAllByRole('row').length
    expect(filasAntes).toBe(productos.length + 1)   // encabezado + una fila por producto

    await user.click(botones[0])

    expect(await screen.findByRole('alert')).toHaveTextContent(
      `Producto ${productos[0].codigo} - ${productos[0].nombre} eliminado`,
    )
    expect(screen.getAllByRole('row')).toHaveLength(filasAntes - 1)
  })

  test('el vendedor ve la lista sin acciones de escritura', async () => {
    sesionDePrueba('Vendedor')
    renderizar()

    expect(await screen.findAllByRole('link', { name: 'Ver' })).toHaveLength(productos.length)
    expect(screen.queryByRole('link', { name: 'Nuevo Producto' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Editar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Eliminar' })).not.toBeInTheDocument()
  })
})
