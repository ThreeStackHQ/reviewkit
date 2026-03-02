import { NextResponse } from 'next/server'

export function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-API-Key',
  }
}

export function corsResponse(body: unknown, init?: ResponseInit) {
  const response = NextResponse.json(body, init)
  const headers = corsHeaders()
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value)
  }
  return response
}

export function corsOptionsResponse() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(),
  })
}
