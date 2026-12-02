import { beforeEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import AdminUsuarios from './AdminUsuarios'
import { usuarios } from '../../data/usuarios'

describe('AdminUsuarios', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('al eliminar un usuario lo quita de la tabla y muestra un mensaje', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><AdminUsuarios /></MemoryRouter>)
    // findBy espera a que la lista termine de cargar (el encabezado de la tabla existe desde antes)
    const botones = await screen.findAllByRole('button', { name: 'Eliminar' })
    const filasAntes = screen.getAllByRole('row').length

    await user.click(botones[0])

    expect(await screen.findByRole('alert')).toHaveTextContent(`Usuario ${usuarios[0].run}`)
    expect(screen.getAllByRole('row')).toHaveLength(filasAntes - 1)
  })
})