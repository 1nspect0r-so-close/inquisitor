import { NextResponse } from 'next/server'
import { getSupabaseClient } from '../../../lib/supabase'
import { mapDbCourse } from '../../../lib/supabaseMappers'
import type { DbCourse } from '../../../lib/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await getSupabaseClient()
  const { data, error } = await supabase
    .from('courses')
    .select('*')

  if (error) {
    console.error('Failed to load courses from Supabase:', error)
    return NextResponse.json(
      { error: 'Failed to load courses' },
      { status: 500 },
    )
  }

  return NextResponse.json(
    ((data ?? []) as DbCourse[]).map((course) => mapDbCourse(course)),
  )
}
