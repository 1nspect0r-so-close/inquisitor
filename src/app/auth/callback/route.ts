import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseClient } from '../../../lib/supabase'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=confirmation', request.url))
  }

  const supabase = await getSupabaseClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    console.error('Supabase auth callback failed:', error)
    return NextResponse.redirect(new URL('/login?error=confirmation', request.url))
  }

  return NextResponse.redirect(new URL('/', request.url))
}
