import prisma from '@/lib/prisma'
import { requireAuth, requireProjectOwnerOrAdmin, withErrorHandling } from '@/lib/auth-helpers'
import { noContent, notFound, badRequest } from '@/lib/api-response'

export const DELETE = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const resolvedParams = await params
  const projectId = parseInt(resolvedParams.id)
  const userId = parseInt(resolvedParams.userId)

  await requireProjectOwnerOrAdmin(user, projectId)

  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
  })

  if (!membership) return notFound('Member not found in this project')

  // Prevent removing the owner
  if (membership.role === 'OWNER') {
    return badRequest('Cannot remove the project owner')
  }

  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId, userId } },
  })

  return noContent()
})
