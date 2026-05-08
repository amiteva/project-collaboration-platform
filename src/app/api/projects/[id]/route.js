import prisma from '@/lib/prisma'
import { requireAuth, requireProjectMember, requireProjectOwnerOrAdmin, withErrorHandling } from '@/lib/auth-helpers'
import { ok, noContent, notFound, badRequest } from '@/lib/api-response'

export const GET = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const id = parseInt((await params).id)

  await requireProjectMember(user, id)

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { joinedAt: 'asc' },
      },
    },
  })

  if (!project) return notFound('Project not found')

  return ok(project)
})

export const DELETE = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const id = parseInt((await params).id)

  await requireProjectOwnerOrAdmin(user, id)

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) return notFound('Project not found')

  await prisma.project.delete({ where: { id } })

  return noContent()
})

export const PATCH = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const id = parseInt((await params).id, 10)

  await requireProjectOwnerOrAdmin(user, id)

  const body = await request.json()
  const { name, description } = body

  if (name !== undefined && !name.trim()) {
    return badRequest('Project name cannot be empty')
  }

  const existing = await prisma.project.findUnique({ where: { id } })
  if (!existing) return notFound('Project not found')

  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description: description?.trim() || null }),
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { joinedAt: 'asc' },
      },
      _count: { select: { tasks: true } },
    },
  })

  return ok(updated)
})
