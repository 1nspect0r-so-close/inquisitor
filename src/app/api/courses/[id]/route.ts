import { NextResponse } from 'next/server'
import { getSupabaseClient } from '../../../../lib/supabase'
import {
  mapDbCourse,
  mapDbLesson,
  mapDbModule,
} from '../../../../lib/supabaseMappers'
import type { DbCourse, DbLesson, DbModule } from '../../../../lib/types'

interface RouteContext {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params
  const supabase = await getSupabaseClient()
  const { data: courseData, error: courseError } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (courseError) {
    console.error('Failed to load course from Supabase:', courseError)
    return NextResponse.json(
      { error: 'Failed to load course' },
      { status: 500 },
    )
  }
  if (!courseData) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  }

  const { data: modulesData, error: modulesError } = await supabase
    .from('modules')
    .select('*')
    .eq('course_id', id)

  if (modulesError) {
    console.error('Failed to load course modules from Supabase:', modulesError)
    return NextResponse.json(
      { error: 'Failed to load course modules' },
      { status: 500 },
    )
  }

  const dbModules = (modulesData ?? []) as DbModule[]
  const moduleIds = dbModules.map((module) => module.id)
  let dbLessons: DbLesson[] = []

  if (moduleIds.length > 0) {
    const { data: lessonsData, error: lessonsError } = await supabase
      .from('lessons')
      .select('*')
      .in('module_id', moduleIds)

    if (lessonsError) {
      console.error('Failed to load course lessons from Supabase:', lessonsError)
      return NextResponse.json(
        { error: 'Failed to load course lessons' },
        { status: 500 },
      )
    }

    dbLessons = (lessonsData ?? []) as DbLesson[]
  }

  const totalLessons = dbModules.reduce(
    (total, module) => total + module.lessons_count,
    0,
  )

  return NextResponse.json({
    course: mapDbCourse(courseData as DbCourse, totalLessons),
    modules: dbModules.map(mapDbModule),
    lessons: dbLessons.map(mapDbLesson),
  })
}
