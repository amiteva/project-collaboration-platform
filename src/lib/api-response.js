import { NextResponse } from 'next/server'

export function ok(data, status = 200) {
  return NextResponse.json({ data }, { status })
}

export function created(data) {
  return NextResponse.json({ data }, { status: 201 })
}

export function noContent() {
  return new Response(null, { status: 204 })
}

export function badRequest(message) {
  return NextResponse.json({ error: message }, { status: 400 })
}

export function unauthorized(message = 'Unauthorized') {
  return NextResponse.json({ error: message }, { status: 401 })
}

export function forbidden(message = 'Forbidden') {
  return NextResponse.json({ error: message }, { status: 403 })
}

export function notFound(message = 'Not found') {
  return NextResponse.json({ error: message }, { status: 404 })
}

export function conflict(message) {
  return NextResponse.json({ error: message }, { status: 409 })
}

export function serverError(message = 'Internal server error') {
  return NextResponse.json({ error: message }, { status: 500 })
}
