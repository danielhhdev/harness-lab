import { expect, test } from 'vitest'
import { buildApp } from '../src/app.ts'

test('GET /salud devuelve 200 y confirma que la API está disponible', async () => {
  const app = buildApp()

  try {
    const response = await app.inject({ method: 'GET', url: '/salud' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ ok: true })
  } finally {
    await app.close()
  }
})
