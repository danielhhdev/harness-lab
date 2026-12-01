import Fastify from 'fastify'
import packageJson from '../package.json' with { type: 'json' }

export function buildApp() {
  const app = Fastify()

  app.get('/salud', async () => ({ ok: true }))
  app.get('/version', async () => ({ version: packageJson.version }))

  return app
}
