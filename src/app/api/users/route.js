import prisma from '@/lib/prisma'
import { requireAuth, withErrorHandling } from '@/lib/auth-helpers'
import { ok } from '@/lib/api-response'

export const GET = withErrorHandling(async () => {
  await requireAuth()

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      projectMembers: {
        select: {
          role: true,
          project: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  return ok(users)
})
