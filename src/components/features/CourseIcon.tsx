interface CourseIconProps {
  subject?: string
  title?: string
  className: string
}

const courseThemes = [
  {
    keywords: ['рус', 'russian', 'литератур', 'язык'],
    emoji: '✍️',
    gradient: 'from-rose-500 via-pink-500 to-orange-400',
  },
  {
    keywords: ['мат', 'math', 'алгебр', 'algebra', 'геометр', 'geometry'],
    emoji: '📐',
    gradient: 'from-indigo-500 via-blue-500 to-cyan-400',
  },
  {
    keywords: ['информат', 'informatics', 'программ'],
    emoji: '💻',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-400',
  },
  {
    keywords: ['сочин', 'essay'],
    emoji: '📝',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-400',
  },
  {
    keywords: ['истор'],
    emoji: '🏛️',
    gradient: 'from-amber-500 via-orange-500 to-rose-400',
  },
  {
    keywords: ['физик'],
    emoji: '⚛️',
    gradient: 'from-sky-500 via-blue-500 to-indigo-500',
  },
  {
    keywords: ['хими'],
    emoji: '🧪',
    gradient: 'from-lime-500 via-emerald-500 to-teal-400',
  },
]

export function CourseIcon({ subject, title, className }: CourseIconProps) {
  const searchText = `${subject ?? ''} ${title ?? ''}`.toLocaleLowerCase('ru')
  const theme = courseThemes.find(({ keywords }) =>
    keywords.some((keyword) => searchText.includes(keyword)),
  )

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${
        theme?.gradient ?? 'from-fuchsia-500 via-indigo-500 to-sky-400'
      } ${className}`}
    >
      <div className="absolute inset-0 bg-white/10" />
      <span className="relative select-none text-4xl drop-shadow-lg sm:text-6xl">
        {theme?.emoji ?? '📚'}
      </span>
    </div>
  )
}
