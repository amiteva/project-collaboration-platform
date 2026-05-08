import { NextResponse } from 'next/server'

export async function POST() {
  const response = NextResponse.json({ data: { message: 'Logged out' } }, { status: 200 })
  response.cookies.set('auth_token', '', {
    httpOnly: true,
    maxAge: 0,
    path: '/',
  })
  return response
}
