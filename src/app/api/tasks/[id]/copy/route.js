import prisma from '@/lib/prisma'
import { requireAuth, requireProjectMember, withErrorHandling } from '@/lib/auth-helpers'
import { created, notFound } from '@/lib/api-response'

export const POST = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const taskId = parseInt((await params).id, 10)

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) return notFound('Task not found')

  await requireProjectMember(user, task.projectId)

  const duplicatedTask = await prisma.task.create({
    data: {
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      status: task.status,
      assignedToUserId: null,
      createdByUserId: user.id,
      dueDate: task.dueDate,
      estimatedTime: task.estimatedTime,
    },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      _count: { select: { comments: true } },
    },
  })

  return created(duplicatedTask)
})
