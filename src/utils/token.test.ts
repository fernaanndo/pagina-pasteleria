import { describe, expect, test } from 'vitest'
import { tokenVigente } from './token'

function tokenConExp(exp: number) {
  return `cabecera.${btoa(JSON.stringify({ exp }))}.firma`
}

describe('tokenVigente', () => {
  const ahora = Math.floor(Date.now() / 1000)

  test('acepta un token que vence en el futuro', () => {
    expect(tokenVigente(tokenConExp(ahora + 60))).toBe(true)
  })

  test('rechaza un token vencido', () => {
    expect(tokenVigente(tokenConExp(ahora - 60))).toBe(false)
  })

  test('rechaza un texto que no es un token', () => {
    expect(tokenVigente('no-es-un-token')).toBe(false)
    expect(tokenVigente('')).toBe(false)
  })
})
