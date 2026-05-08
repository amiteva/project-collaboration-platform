import { ok, unauthorized } from '@/lib/api-response'
import { getAuthUserFromRequest } from '@/lib/auth-helpers'

export async function GET() {
  const user = await getAuthUserFromRequest()
  if (!user) return unauthorized()
  return ok({ id: user.id, name: user.name, email: user.email, role: user.role })
}
