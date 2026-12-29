import './types'
import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { Server } from 'socket.io'
import { createServer } from 'http'
import { registerSocketHandlers } from './socket/index'
import { authRoutes } from './auth/routes'
import { userRoutes } from './users/routes'
import { PACK_META } from './packs'

const PORT = Number(process.env.PORT ?? 4000)
const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production'
const CLIENT_URLS = (process.env.CLIENT_URLS ?? 'http://localhost:8081,http://localhost:3000').split(',')

async function main() {
  const fastify = Fastify({ logger: false })

  await fastify.register(cors, { origin: true, credentials: true })
  await fastify.register(jwt, { secret: JWT_SECRET })

  fastify.get('/health', async () => ({ status: 'ok', ts: Date.now() }))
  fastify.get('/packs', async () => ({ packs: PACK_META }))

  await fastify.register(authRoutes)
  await fastify.register(userRoutes)

  const httpServer = createServer(fastify.server)

  const io = new Server(httpServer, {
    cors: { origin: true, methods: ['GET', 'POST'], credentials: true },
  })

  registerSocketHandlers(io)

  await fastify.ready()

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 API running on http://localhost:${PORT}`)
    console.log(`🔌 Socket.io ready`)
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
