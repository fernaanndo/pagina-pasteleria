import { beforeEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import RutaProtegida from './RutaProtegida'
import AuthProvider from '../context/AuthProvider'
import { sesionDePrueba } from '../testUtils'

// Mismo esquema de rutas que App.tsx: el panel para Administrador y Vendedor,
// y dentro de él una zona exclusiva del Administrador.
function renderizarEn(ruta: string) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<p>Tienda</p>} />
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route element={<RutaProtegida roles={['Administrador', 'Vendedor']} />}>
            <Route path="/admin/productos" element={<p>Productos del panel</p>} />
            <Route element={<RutaProtegida roles={['Administrador']} />}>
              <Route path="/admin/usuarios" element={<p>Usuarios del panel</p>} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('RutaProtegida', () => {
  beforeEach(() => localStorage.clear())

  test('sin sesión redirige al inicio de sesión', () => {
    renderizarEn('/admin/productos')
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
  })

  test('un cliente es devuelto a la tienda', () => {
    sesionDePrueba('Cliente')
    renderizarEn('/admin/productos')
    expect(screen.getByText('Tienda')).toBeInTheDocument()
  })

  test('un vendedor entra a los productos del panel', () => {
    sesionDePrueba('Vendedor')
    renderizarEn('/admin/productos')
    expect(screen.getByText('Productos del panel')).toBeInTheDocument()
  })

  test('un vendedor no entra a usuarios: vuelve a los productos del panel', () => {
    sesionDePrueba('Vendedor')
    renderizarEn('/admin/usuarios')
    expect(screen.getByText('Productos del panel')).toBeInTheDocument()
  })

  test('un administrador entra a usuarios', () => {
    sesionDePrueba('Administrador')
    renderizarEn('/admin/usuarios')
    expect(screen.getByText('Usuarios del panel')).toBeInTheDocument()
  })

  test('una sesión con el token vencido se descarta', () => {
    sesionDePrueba('Administrador')
    const sesion = JSON.parse(localStorage.getItem('pasteleria-sesion')!)
    const vencido = Math.floor(Date.now() / 1000) - 60
    sesion.token = `simulado.${btoa(JSON.stringify({ exp: vencido }))}.simulado`
    localStorage.setItem('pasteleria-sesion', JSON.stringify(sesion))

    renderizarEn('/admin/usuarios')

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
    expect(localStorage.getItem('pasteleria-sesion')).toBeNull()
  })
})
