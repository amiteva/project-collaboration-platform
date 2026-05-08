import prisma from '@/lib/prisma'
import { requireAuth, withErrorHandling } from '@/lib/auth-helpers'
import { noContent, notFound, forbidden } from '@/lib/api-response'

export const DELETE = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const commentId = parseInt((await params).id)

  const comment = await prisma.taskComment.findUnique({
    where: { id: commentId },
  })

  if (!comment) return notFound('Comment not found')

  if (comment.userId !== user.id) {
    return forbidden('Only the comment author can delete this comment')
  }

  await prisma.taskComment.delete({ where: { id: commentId } })

  return noContent()
})
