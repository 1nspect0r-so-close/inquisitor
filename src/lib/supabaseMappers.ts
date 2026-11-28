import type {
  Course,
  DbCourse,
  DbLesson,
  DbModule,
  Lesson,
  Module,
} from './types'

export function mapDbCourse(
  course: DbCourse,
  totalLessons = 0,
): Course {
  return {
    id: course.id,
    title: course.title,
    teacher: course.teacher,
    image: course.image_url,
    tags: course.tags ?? [],
    subject: course.subject ?? course.title,
    examType: course.exam_type ?? undefined,
    progress: 0,
    totalLessons,
  }
}

export function mapDbModule(module: DbModule): Module {
  return {
    id: module.id,
    courseId: module.course_id,
    title: module.title,
    lessonsCount: module.lessons_count,
    status:
      module.status === 'progress'
        ? `0 из ${module.lessons_count}`
        : module.status,
  }
}

export function mapDbLesson(lesson: DbLesson): Lesson {
  return {
    id: lesson.id,
    moduleId: lesson.module_id,
    title: lesson.title,
    date: lesson.date,
    time: lesson.time,
    videoUrl: lesson.video_url,
    materials: lesson.materials ?? [],
  }
}
