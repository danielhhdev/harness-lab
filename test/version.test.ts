import { expect, test } from 'vitest'
import packageJson from '../package.json' with { type: 'json' }
import { buildApp } from '../src/app.ts'

test('GET /version devuelve 200 y la versión de package.json', async () => {
  const app = buildApp()

  try {
    const response = await app.inject({ method: 'GET', url: '/version' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ version: packageJson.version })
  } finally {
    await app.close()
  }
})
