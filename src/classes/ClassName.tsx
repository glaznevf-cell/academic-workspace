import { ClassMark } from './ClassMark'
import type { Course } from './repository'

export function ClassName({ course, heading }: { course: Course, heading?: boolean }) {
  return (
    <span className={'flex min-w-0 items-center gap-2 ' + (heading ? 'text-page' : 'text-item')}>
      <ClassMark course={course} />
      <span className="wrap-anywhere">{course.name}</span>
    </span>
  )
}
