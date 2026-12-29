import type { FastifyInstance } from 'fastify'
import { requireAuth } from '../auth/middleware'
import { prisma } from '../db'
import { z } from 'zod'

const UpdateProfileSchema = z.object({
  displayName: z.string().min(1).max(32).optional(),
  bio: z.string().max(160).optional(),
  avatarUrl: z.string().url().optional(),
})

export async function userRoutes(app: FastifyInstance) {
  // ── Get my profile ─────────────────────────────────────────────────────────
  app.get('/users/me', { preHandler: requireAuth }, async (req, reply) => {
    const user = req.currentUser!
    const stats = await prisma.gameResult.count({ where: { userId: user.id } })
    return reply.send({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      username: user.username,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      trophyCount: user.trophyCount,
      streakCount: user.streakCount,
      gamesPlayed: stats,
    })
  })

  // ── Update profile ─────────────────────────────────────────────────────────
  app.patch('/users/me', { preHandler: requireAuth }, async (req, reply) => {
    const parsed = UpdateProfileSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.issues[0].message })
    }
    const updated = await prisma.user.update({
      where: { id: req.currentUser!.id },
      data: parsed.data,
    })
    return reply.send({
      id: updated.id,
      displayName: updated.displayName,
      username: updated.username,
      avatarUrl: updated.avatarUrl,
      bio: updated.bio,
    })
  })

  // ── Get game history ───────────────────────────────────────────────────────
  app.get('/users/me/history', { preHandler: requireAuth }, async (req, reply) => {
    const results = await prisma.gameResult.findMany({
      where: { userId: req.currentUser!.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return reply.send({ results })
  })

  // ── Get public profile ─────────────────────────────────────────────────────
  app.get('/users/:username', async (req, reply) => {
    const { username } = req.params as { username: string }
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true, displayName: true, username: true, avatarUrl: true, bio: true, trophyCount: true },
    })
    if (!user) return reply.status(404).send({ error: 'User not found' })
    return reply.send(user)
  })
}
