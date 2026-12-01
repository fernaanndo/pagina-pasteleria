import { beforeEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App'
import { sesionDePrueba } from './testUtils'

function renderizarEn(ruta: string) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  beforeEach(() => localStorage.clear())

  test('con sesión de administrador muestra el dashboard en /admin', () => {
    sesionDePrueba('Administrador')
    renderizarEn('/admin')

    expect(screen.getByRole('heading', { name: 'Panel de administración' })).toBeInTheDocument()
  })

  test('sin sesión, /admin redirige al inicio de sesión', () => {
    renderizarEn('/admin')

    expect(screen.getByRole('heading', { name: 'Inicio de sesión' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Panel de administración' })).not.toBeInTheDocument()
  })
})
