import { NextResponse } from 'next/server'
import { getSupabaseClient } from '../../../../lib/supabase'
import { mapDbLesson } from '../../../../lib/supabaseMappers'
import type { DbLesson } from '../../../../lib/types'

interface RouteContext {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params
  const supabase = await getSupabaseClient()
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('Failed to load lesson from Supabase:', error)
    return NextResponse.json(
      { error: 'Failed to load lesson' },
      { status: 500 },
    )
  }
  if (!data) {
    return NextResponse.json({ error: 'Lesson not found' }, { status: 404 })
  }

  return NextResponse.json(mapDbLesson(data as DbLesson))
}
