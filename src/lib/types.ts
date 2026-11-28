export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: 'student' | 'teacher' | 'admin'
}

export interface Course {
  id: string
  title: string
  teacher: string
  image: string
  tags: string[]
  subject?: string
  examType?: string
  progress: number
  totalLessons: number
}

export interface DbCourse {
  id: string
  title: string
  teacher: string
  image_url: string
  tags: string[]
  created_at: string
  subject?: string | null
  exam_type?: string | null
}

export interface DbStudent {
  id: string
  auth_id: string
  name: string
  email: string
  role: 'student' | 'admin'
}

export interface DbModule {
  id: string
  course_id: string
  title: string
  lessons_count: number
  status: string
  block_number: number | null
}

export interface DbLesson {
  id: string
  module_id: string
  title: string
  date: string
  time: string
  video_url: string
  materials: Material[] | null
}

export interface CourseDetails {
  course: Course
  modules: Module[]
  lessons: Lesson[]
}

export interface Module {
  id: string
  courseId: string
  title: string
  lessonsCount: number
  status: string
}

export interface Material {
  name: string
  url: string
  storage_path?: string
}

export interface Lesson {
  id: string
  moduleId: string
  title: string
  date: string
  time: string
  videoUrl: string
  materials: Material[]
}

export interface Ticket {
  id: string
  status: string
  text: string
  date: string
  category?: string
  courseName?: string
}
