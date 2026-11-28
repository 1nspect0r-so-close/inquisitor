import { loadEnvConfig } from '@next/env'
import { createClient } from '@supabase/supabase-js'
import { courses, lessons, modules } from './mockData'
import type { DbCourse, DbLesson, DbModule } from './types'

loadEnvConfig(process.cwd())

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY before running the seed.',
  )
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

const fallbackCourseIds: Record<string, string> = {
  profmat: '10000000-0000-4000-8000-000000000001',
  'russian-language': '10000000-0000-4000-8000-000000000002',
  informatics: '10000000-0000-4000-8000-000000000003',
  'final-essay': '10000000-0000-4000-8000-000000000004',
}

const fallbackModuleIds: Record<string, string> = {
  'final-essay-masha-ptitsa': '20000000-0000-4000-8000-000000000001',
  'final-essay-kotiki': '20000000-0000-4000-8000-000000000002',
  'final-essay-vera-flex': '20000000-0000-4000-8000-000000000003',
}

const fallbackLessonIds: Record<string, string> = {
  'final-essay-lesson-1': '30000000-0000-4000-8000-000000000001',
  'final-essay-lesson-2': '30000000-0000-4000-8000-000000000002',
}

async function seedTable(
  table: 'courses' | 'modules' | 'lessons',
  rows: Record<string, unknown>[],
) {
  const { error } = await supabase.from(table).upsert(rows, {
    onConflict: 'id',
  })

  if (error) {
    throw new Error(`Failed to seed ${table}: ${error.message}`)
  }
}

async function seed() {
  const { data: existingCourses, error: existingCoursesError } =
    await supabase.from('courses').select('id,title')
  if (existingCoursesError) {
    throw new Error(`Failed to read courses before seeding: ${existingCoursesError.message}`)
  }

  const courseRows = (existingCourses ?? []) as Pick<DbCourse, 'id' | 'title'>[]
  const courseIds = new Map(
    courses.map((course) => [
      course.id,
      courseRows.find((row) => row.title === course.title)?.id ??
        fallbackCourseIds[course.id],
    ]),
  )

  await seedTable(
    'courses',
    courses.map(({ id, title, teacher, image, tags, subject, examType }) => ({
      id: courseIds.get(id),
      title,
      teacher,
      image_url: image,
      tags,
      subject,
      exam_type: examType,
    })),
  )

  const { data: existingModules, error: existingModulesError } =
    await supabase.from('modules').select('id,course_id,title')
  if (existingModulesError) {
    throw new Error(`Failed to read modules before seeding: ${existingModulesError.message}`)
  }

  const moduleRows = (existingModules ?? []) as Pick<
    DbModule,
    'id' | 'course_id' | 'title'
  >[]
  const moduleIds = new Map(
    modules.map((module) => {
      const courseId = courseIds.get(module.courseId)
      const existingModule = moduleRows.find(
        (row) => row.course_id === courseId && row.title === module.title,
      )

      return [
        module.id,
        existingModule?.id ?? fallbackModuleIds[module.id],
      ]
    }),
  )

  const nextBlockNumberByCourse = new Map<string, number>()
  const moduleSeedRows = modules.map(
    ({ id, courseId, title, lessonsCount, status }) => {
      const databaseCourseId = courseIds.get(courseId)
      const nextBlockNumber = (nextBlockNumberByCourse.get(courseId) ?? 0) + 1
      nextBlockNumberByCourse.set(courseId, nextBlockNumber)

      return {
        id: moduleIds.get(id),
        course_id: databaseCourseId,
        title,
        lessons_count: lessonsCount,
        status,
        block_number: nextBlockNumber <= 8 ? nextBlockNumber : null,
      }
    },
  )

  await seedTable('modules', moduleSeedRows)

  const { data: existingLessons, error: existingLessonsError } =
    await supabase.from('lessons').select('id,module_id,title')
  if (existingLessonsError) {
    throw new Error(`Failed to read lessons before seeding: ${existingLessonsError.message}`)
  }

  const lessonRows = (existingLessons ?? []) as Pick<
    DbLesson,
    'id' | 'module_id' | 'title'
  >[]
  const lessonIds = new Map(
    lessons.map((lesson) => {
      const moduleId = moduleIds.get(lesson.moduleId)
      const existingLesson = lessonRows.find(
        (row) => row.module_id === moduleId && row.title === lesson.title,
      )

      return [lesson.id, existingLesson?.id ?? fallbackLessonIds[lesson.id]]
    }),
  )

  await seedTable(
    'lessons',
    lessons.map(
      ({ id, moduleId, title, date, time, videoUrl, materials }) => ({
        id: lessonIds.get(id),
        module_id: moduleIds.get(moduleId),
        title,
        date,
        time,
        video_url: videoUrl,
        materials,
      }),
    ),
  )

  console.info('Supabase seed completed.')
}

seed().catch((error: unknown) => {
  console.error('Supabase seed failed:', error)
  process.exitCode = 1
})
