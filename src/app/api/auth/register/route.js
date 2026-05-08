import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { signToken } from '@/lib/auth-helpers'
import { badRequest, conflict, serverError } from '@/lib/api-response'

export async function POST(request) {
  try {
    const body = await request.json()
    const { name, email, password } = body

    if (!name || !email || !password) {
      return badRequest('Name, email, and password are required')
    }

    if (password.length < 6) {
      return badRequest('Password must be at least 6 characters')
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) return conflict('An account with this email already exists')

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: { name: name.trim(), email: email.trim().toLowerCase(), passwordHash, role: 'USER' },
    })

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role })

    const response = NextResponse.json(
      { data: { id: user.id, name: user.name, email: user.email, role: user.role } },
      { status: 201 }
    )

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch (err) {
    console.error(err)
    return serverError()
  }
}
