import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import prisma from './prisma'

const JWT_SECRET = process.env.JWT_SECRET

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

// Next.js 15+ cookies() is async
export async function getTokenFromCookies() {
  const cookieStore = await cookies()
  return cookieStore.get('auth_token')?.value ?? null
}

// Returns the decoded user from the request cookie, or null
export async function getAuthUserFromRequest() {
  const token = await getTokenFromCookies()
  if (!token) return null
  return verifyToken(token)
}

// Throws a Response if user is not authenticated
export async function requireAuth() {
  const user = await getAuthUserFromRequest()
  if (!user) {
    throw new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return user
}

// Throws 401/403 if user is not a member of the project
export async function requireProjectMember(user, projectId) {
  if (user.role === 'ADMIN') return // ADMIN bypasses all project checks

  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: user.id } },
  })

  if (!membership) {
    throw new Response(JSON.stringify({ error: 'Forbidden: not a project member' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return membership
}

// Throws 403 if user is not OWNER or ADMIN
export async function requireProjectOwnerOrAdmin(user, projectId) {
  if (user.role === 'ADMIN') return // ADMIN bypasses

  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: user.id } },
  })

  if (!membership || membership.role !== 'OWNER') {
    throw new Response(JSON.stringify({ error: 'Forbidden: only project owner or admin' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return membership
}

// Throws 403 if user is not system ADMIN
export function requireAdmin(user) {
  if (user.role !== 'ADMIN') {
    throw new Response(JSON.stringify({ error: 'Forbidden: admin only' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

// Wraps a route handler and catches thrown Responses (auth errors)
export function withErrorHandling(handler) {
  return async (...args) => {
    try {
      return await handler(...args)
    } catch (err) {
      if (err instanceof Response) return err
      console.error(err)
      return new Response(JSON.stringify({ error: 'Internal server error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }
}
