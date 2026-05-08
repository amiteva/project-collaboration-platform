import prisma from '@/lib/prisma'
import { requireAuth, requireProjectMember, withErrorHandling } from '@/lib/auth-helpers'
import { ok, created, badRequest } from '@/lib/api-response'

const VALID_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE']

export const GET = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const projectId = parseInt((await params).id)

  await requireProjectMember(user, projectId)

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')

  if (status && !VALID_STATUSES.includes(status)) {
    return badRequest(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`)
  }

  const tasks = await prisma.task.findMany({
    where: {
      projectId,
      ...(status ? { status } : {}),
    },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      _count: { select: { comments: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return ok(tasks)
})

export const POST = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const projectId = parseInt((await params).id)

  await requireProjectMember(user, projectId)

  const body = await request.json()
  const { title, description, status, assignedToUserId, dueDate, estimatedTime } = body

  if (!title || !title.trim()) return badRequest('Task title is required')

  if (status && !VALID_STATUSES.includes(status)) {
    return badRequest(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`)
  }

  const parsedAssignee = assignedToUserId ? parseInt(assignedToUserId) : null

  // Validate assignee is a project member
  if (parsedAssignee) {
    const membership = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: parsedAssignee } },
    })
    if (!membership) return badRequest('Assignee must be a member of this project')
  }

  const task = await prisma.task.create({
    data: {
      projectId,
      title: title.trim(),
      description: description?.trim() || null,
      status: status || 'TODO',
      assignedToUserId: parsedAssignee,
      createdByUserId: user.id,
      dueDate: dueDate ? new Date(dueDate) : null,
      estimatedTime: estimatedTime ? parseFloat(estimatedTime) : null,
    },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      _count: { select: { comments: true } },
    },
  })

  return created(task)
})
