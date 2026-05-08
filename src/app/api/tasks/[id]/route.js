import prisma from '@/lib/prisma'
import { requireAuth, requireProjectMember, withErrorHandling } from '@/lib/auth-helpers'
import { ok, noContent, badRequest, notFound } from '@/lib/api-response'

const VALID_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE']

export const PATCH = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const taskId = parseInt((await params).id)

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) return notFound('Task not found')

  await requireProjectMember(user, task.projectId)

  const body = await request.json()
  const { title, description, status, assignedToUserId, dueDate, estimatedTime } = body

  if (status && !VALID_STATUSES.includes(status)) {
    return badRequest(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`)
  }

  if (title !== undefined && !title.trim()) {
    return badRequest('Task title cannot be empty')
  }

  const parsedAssignee = assignedToUserId !== undefined
    ? (assignedToUserId ? parseInt(assignedToUserId) : null)
    : undefined

  // Validate assignee is a project member
  if (parsedAssignee) {
    const membership = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: task.projectId, userId: parsedAssignee } },
    })
    if (!membership) return badRequest('Assignee must be a member of this project')
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(title !== undefined && { title: title.trim() }),
      ...(description !== undefined && { description: description?.trim() || null }),
      ...(status !== undefined && { status }),
      ...(parsedAssignee !== undefined && { assignedToUserId: parsedAssignee }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(estimatedTime !== undefined && { estimatedTime: estimatedTime ? parseFloat(estimatedTime) : null }),
    },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      _count: { select: { comments: true } },
    },
  })

  return ok(updated)
})

export const DELETE = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const taskId = parseInt((await params).id)

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) return notFound('Task not found')

  // Owners and members can both delete
  await requireProjectMember(user, task.projectId)

  await prisma.task.delete({ where: { id: taskId } })

  return noContent()
})
