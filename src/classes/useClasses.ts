import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import { classRepository, type Course } from './repository'

export function useClassStore() {
  const [courses, setCourses] = useState<Course[]>([])
  const [status, setStatus] = useState('Loading classes…')
  useEffect(() => {
    let current = true
    classRepository.list().then(rows => {
      if (current) {
        setCourses(rows)
        setStatus('')
      }
    }).catch(() => {
      if (current) setStatus('Unable to read saved classes. Check browser storage and reload. No data was changed.')
    })
    return () => { current = false }
  }, [])

  return { courses, status, setCourses, active: courses.filter(c => !c.archived) }
}

export function useClasses() {
  return useOutletContext<ReturnType<typeof useClassStore>>()
}
