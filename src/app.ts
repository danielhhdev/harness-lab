import Fastify from 'fastify'

export function buildApp() {
  const app = Fastify()

  app.get('/salud', async () => ({ ok: true }))

  return app
}
