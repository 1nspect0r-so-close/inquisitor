import type { Course, Lesson, Module, Ticket } from './types'

export const courses: Course[] = [
  {
    id: 'profmat',
    title: 'Профмат',
    teacher: 'Ильич',
    image: '/images/courses/profmat.jpg',
    tags: ['ЕГЭ'],
    subject: 'Математика',
    examType: 'ЕГЭ',
    progress: 0,
    totalLessons: 30,
  },
  {
    id: 'russian-language',
    title: 'Русский язык',
    teacher: 'Маша Птица',
    image: '/images/courses/russian-language.jpg',
    tags: ['годовой', 'ЕГЭ'],
    subject: 'Русский язык',
    examType: 'ЕГЭ',
    progress: 0,
    totalLessons: 36,
  },
  {
    id: 'informatics',
    title: 'Информатика',
    teacher: 'Артем Иваев',
    image: '/images/courses/informatics.jpg',
    tags: [],
    subject: 'Информатика',
    examType: 'ЕГЭ',
    progress: 0,
    totalLessons: 32,
  },
  {
    id: 'final-essay',
    title: 'Итоговое сочинение',
    teacher: 'Смесь 7 онлайн-школ',
    image: '/images/courses/final-essay.jpg',
    tags: [],
    subject: 'Итоговое сочинение',
    examType: 'Итоговое сочинение',
    progress: 0,
    totalLessons: 23,
  },
]

export const modules: Module[] = [
  {
    id: 'final-essay-masha-ptitsa',
    courseId: 'russian-language',
    title: 'Блок 1',
    lessonsCount: 10,
    status: '0 из 10',
  },
  {
    id: 'final-essay-kotiki',
    courseId: 'final-essay',
    title: 'Котики',
    lessonsCount: 1,
    status: '1 урок по расписанию',
  },
  {
    id: 'final-essay-vera-flex',
    courseId: 'final-essay',
    title: 'Вера флекс',
    lessonsCount: 5,
    status: '0 из 5',
  },
]

export const lessons: Lesson[] = [
  {
    id: 'final-essay-lesson-1',
    moduleId: 'final-essay-masha-ptitsa',
    title: 'Урок 1. Все про итоговое сочинение...',
    date: '2026-12-01',
    time: '18:00',
    videoUrl: '',
    materials: [{ name: 'Скрипт.pdf', url: '/materials/script.pdf' }],
  },
  {
    id: 'final-essay-lesson-2',
    moduleId: 'final-essay-masha-ptitsa',
    title: 'Урок 2. Разбор 2 направления...',
    date: '2026-12-03',
    time: '18:00',
    videoUrl: '',
    materials: [],
  },
]

export const tickets: Ticket[] = [
  {
    id: '81',
    status: 'В работе',
    text: 'Не открывается запись урока',
    date: '2026-11-27',
    courseName: 'Итоговое сочинение',
  },
  {
    id: '80',
    status: 'В работе',
    text: 'Вопрос по материалам курса',
    date: '2026-11-26',
    courseName: 'Русский язык',
  },
]
