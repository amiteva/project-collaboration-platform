import prisma from '@/lib/prisma'
import { requireAuth, withErrorHandling } from '@/lib/auth-helpers'
import { ok } from '@/lib/api-response'

export const GET = withErrorHandling(async () => {
  const user = await requireAuth()

  const tasks = await prisma.task.findMany({
    where: { assignedToUserId: user.id },
    include: {
      project: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      _count: { select: { comments: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return ok(tasks)
})
