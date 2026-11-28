import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

function redirectWithCookies(
  url: URL,
  supabaseResponse?: NextResponse,
): NextResponse {
  const response = NextResponse.redirect(url)
  supabaseResponse?.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie)
  })
  return response
}

function loginRedirect(request: NextRequest, reason?: string): URL {
  const loginUrl = request.nextUrl.clone()
  loginUrl.pathname = '/login'
  loginUrl.search = ''

  if (reason) {
    loginUrl.searchParams.set('error', reason)
  } else {
    loginUrl.searchParams.set(
      'next',
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    )
  }

  return loginUrl
}

export async function proxy(request: NextRequest) {
  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin')
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error(
      '[Supabase Error] Proxy is missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    )
    return isAdminRoute
      ? redirectWithCookies(loginRedirect(request, 'supabase-config'))
      : NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })
  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })

          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    })

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error && error.name !== 'AuthSessionMissingError') {
      console.error('[Supabase Error] Could not validate the current session:', error)
    }

    if (isAdminRoute && !user) {
      return redirectWithCookies(loginRedirect(request), supabaseResponse)
    }

    if (isAdminRoute && user) {
      const { data: student, error: roleError } = await supabase
        .from('students')
        .select('role')
        .eq('auth_id', user.id)
        .maybeSingle()

      if (roleError) {
        console.error('[Supabase Error] Could not read the current user role:', roleError)
        return redirectWithCookies(
          loginRedirect(request, 'admin-check-failed'),
          supabaseResponse,
        )
      }

      if (student?.role !== 'admin') {
        const homeUrl = new URL('/', request.url)
        return redirectWithCookies(homeUrl, supabaseResponse)
      }
    }

    return supabaseResponse
  } catch (error) {
    console.error('[Supabase Error] Proxy invocation failed:', error)
    return isAdminRoute
      ? redirectWithCookies(
          loginRedirect(request, 'auth-unavailable'),
          supabaseResponse,
        )
      : supabaseResponse
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
