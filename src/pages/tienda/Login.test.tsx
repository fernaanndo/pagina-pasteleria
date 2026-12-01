import { beforeEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import Login from './Login'
import AuthProvider from '../../context/AuthProvider'
import { usuarios } from '../../data/usuarios'

function renderizar() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<p>Tienda</p>} />
          <Route path="/admin" element={<p>Panel admin</p>} />
          <Route path="/admin/productos" element={<p>Productos del panel</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function iniciarSesion(correo: string, password: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Correo'), correo)
  await user.type(screen.getByLabelText('Contraseña'), password)
  await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
}

function usuarioDeTipo(tipo: string) {
  return usuarios.find((u) => u.tipoUsuario === tipo)!
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  test('muestra un error si el correo o la contraseña son incorrectos', async () => {
    renderizar()
    await iniciarSesion('nadie@duoc.cl', '1234')

    // findBy espera a que termine la llamada asíncrona al servicio
    expect(await screen.findByText('Correo o contraseña incorrectos')).toBeInTheDocument()
    expect(localStorage.getItem('pasteleria-sesion')).toBeNull()
  })

  test('un administrador entra al panel y su sesión queda guardada', async () => {
    const admin = usuarioDeTipo('Administrador')
    renderizar()
    await iniciarSesion(admin.correo, admin.password!)

    expect(await screen.findByText('Panel admin')).toBeInTheDocument()

    const sesion = JSON.parse(localStorage.getItem('pasteleria-sesion') ?? '{}')
    expect(sesion.token).toBeTruthy()
    expect(sesion.usuario.tipoUsuario).toBe('Administrador')
    expect(sesion.usuario.password).toBeUndefined()
  })

  test('un vendedor entra a la lista de productos del panel', async () => {
    const vendedor = usuarioDeTipo('Vendedor')
    renderizar()
    await iniciarSesion(vendedor.correo, vendedor.password!)

    expect(await screen.findByText('Productos del panel')).toBeInTheDocument()
  })

  test('un cliente vuelve a la tienda', async () => {
    const cliente = usuarioDeTipo('Cliente')
    renderizar()
    await iniciarSesion(cliente.correo, cliente.password!)

    expect(await screen.findByText('Tienda')).toBeInTheDocument()
  })
})
