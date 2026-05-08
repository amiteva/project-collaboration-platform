import prisma from '@/lib/prisma'
import { requireAuth, withErrorHandling } from '@/lib/auth-helpers'
import { ok, created, badRequest, serverError } from '@/lib/api-response'

export const GET = withErrorHandling(async () => {
  const user = await requireAuth()

  let projects

  if (user.role === 'ADMIN') {
    // ADMIN sees all projects
    projects = await prisma.project.findMany({
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
  } else {
    // Regular users see only projects they are members of
    projects = await prisma.project.findMany({
      where: {
        members: { some: { userId: user.id } },
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  return ok(projects)
})

export const POST = withErrorHandling(async (request) => {
  const user = await requireAuth()
  const body = await request.json()
  const { name, description } = body

  if (!name || !name.trim()) return badRequest('Project name is required')

  const project = await prisma.project.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      ownerId: user.id,
      members: {
        create: { userId: user.id, role: 'OWNER' },
      },
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
      _count: { select: { tasks: true } },
    },
  })

  return created(project)
})
