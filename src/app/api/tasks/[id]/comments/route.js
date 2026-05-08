import prisma from '@/lib/prisma'
import { requireAuth, requireProjectMember, withErrorHandling } from '@/lib/auth-helpers'
import { ok, created, badRequest, notFound } from '@/lib/api-response'

export const GET = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const taskId = parseInt((await params).id)

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) return notFound('Task not found')

  await requireProjectMember(user, task.projectId)

  const comments = await prisma.taskComment.findMany({
    where: { taskId },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'asc' },
  })

  return ok(comments)
})

export const POST = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const taskId = parseInt((await params).id)

  const task = await prisma.task.findUnique({ where: { id: taskId } })
  if (!task) return notFound('Task not found')

  await requireProjectMember(user, task.projectId)

  const body = await request.json()
  const { content } = body

  if (!content || !content.trim()) return badRequest('Comment content is required')

  const comment = await prisma.taskComment.create({
    data: {
      taskId,
      userId: user.id,
      content: content.trim(),
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  })

  return created(comment)
})
