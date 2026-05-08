import prisma from '@/lib/prisma'
import { requireAuth, requireProjectOwnerOrAdmin, withErrorHandling } from '@/lib/auth-helpers'
import { ok, created, badRequest, notFound, conflict } from '@/lib/api-response'

export const GET = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const projectId = parseInt((await params).id)

  await requireProjectOwnerOrAdmin(user, projectId)

  const members = await prisma.projectMember.findMany({
    where: { projectId },
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
    orderBy: { joinedAt: 'asc' },
  })

  return ok(members)
})

export const POST = withErrorHandling(async (request, { params }) => {
  const user = await requireAuth()
  const projectId = parseInt((await params).id)

  await requireProjectOwnerOrAdmin(user, projectId)

  const body = await request.json()
  const { email } = body

  if (!email || !email.trim()) return badRequest('User email is required')

  const targetUser = await prisma.user.findUnique({ where: { email: email.trim() } })
  if (!targetUser) return notFound('No user found with that email')

  const existing = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: targetUser.id } },
  })
  if (existing) return conflict('User is already a member of this project')

  const member = await prisma.projectMember.create({
    data: {
      projectId,
      userId: targetUser.id,
      role: 'MEMBER',
    },
    include: {
      user: { select: { id: true, name: true, email: true, role: true } },
    },
  })

  return created(member)
})
