import type { FastifyRequest, FastifyReply } from 'fastify'
import { prisma } from '../db'

export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  try {
    await req.jwtVerify()
    const payload = req.user as { sub: string; email: string }
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) return reply.status(401).send({ error: 'User not found' })
    req.currentUser = user
  } catch {
    return reply.status(401).send({ error: 'Unauthorized' })
  }
}
