import type { FastifyInstance } from 'fastify'
import bcrypt from 'bcryptjs'
import { prisma } from '../db'
import { z } from 'zod'
import crypto from 'crypto'

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(1).max(32),
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/),
})

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

const REFRESH_EXPIRY_DAYS = 30
const ACCESS_EXPIRY = '15m'

function generateRefreshToken() {
  return crypto.randomBytes(64).toString('hex')
}

export async function authRoutes(app: FastifyInstance) {
  // ── Register ───────────────────────────────────────────────────────────────
  app.post('/auth/register', async (req, reply) => {
    const parsed = RegisterSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.issues[0].message })
    }
    const { email, password, displayName, username } = parsed.data

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    })
    if (existing) {
      const field = existing.email === email ? 'Email' : 'Username'
      return reply.status(409).send({ error: `${field} already taken` })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { email, passwordHash, displayName, username },
    })

    const accessToken = app.jwt.sign({ sub: user.id, email: user.email }, { expiresIn: ACCESS_EXPIRY })
    const refreshToken = generateRefreshToken()
    const expiresAt = new Date(Date.now() + REFRESH_EXPIRY_DAYS * 86400 * 1000)

    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } })

    return reply.send({
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, displayName: user.displayName, username: user.username },
    })
  })

  // ── Login ──────────────────────────────────────────────────────────────────
  app.post('/auth/login', async (req, reply) => {
    const parsed = LoginSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid credentials' })
    }
    const { email, password } = parsed.data

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user?.passwordHash) {
      return reply.status(401).send({ error: 'Invalid email or password' })
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) return reply.status(401).send({ error: 'Invalid email or password' })

    const accessToken = app.jwt.sign({ sub: user.id, email: user.email }, { expiresIn: ACCESS_EXPIRY })
    const refreshToken = generateRefreshToken()
    const expiresAt = new Date(Date.now() + REFRESH_EXPIRY_DAYS * 86400 * 1000)

    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } })

    return reply.send({
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, displayName: user.displayName, username: user.username, avatarUrl: user.avatarUrl },
    })
  })

  // ── Refresh ────────────────────────────────────────────────────────────────
  app.post('/auth/refresh', async (req, reply) => {
    const { refreshToken } = req.body as { refreshToken?: string }
    if (!refreshToken) return reply.status(400).send({ error: 'Missing refresh token' })

    const record = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    })

    if (!record || record.expiresAt < new Date()) {
      return reply.status(401).send({ error: 'Invalid or expired refresh token' })
    }

    const accessToken = app.jwt.sign(
      { sub: record.user.id, email: record.user.email },
      { expiresIn: ACCESS_EXPIRY }
    )

    return reply.send({ accessToken })
  })

  // ── Logout ─────────────────────────────────────────────────────────────────
  app.post('/auth/logout', async (req, reply) => {
    const { refreshToken } = req.body as { refreshToken?: string }
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } })
    }
    return reply.send({ success: true })
  })
}
