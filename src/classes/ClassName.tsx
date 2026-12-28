import type { Course } from './repository'

export function ClassName({ course, heading }: { course: Course, heading?: boolean }) {
  return (
    <span className={'flex min-w-0 items-center gap-2 ' + (heading ? 'text-page' : 'text-item')}>
      <span aria-hidden className="size-3 shrink-0 rounded-sm border border-muted/60"
        style={{ backgroundColor: course.color }} />
      <span className="wrap-anywhere">{course.name}</span>
    </span>
  )
}
