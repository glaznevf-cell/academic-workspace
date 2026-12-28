import { useClasses } from '../classes/useClasses'
import { ClassName } from '../classes/ClassName'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { sections } from '../app/sections'
import hills from '../assets/hills.svg'

export function Dashboard() {
  const { active, status } = useClasses()
  return (
    <>
      <title>Dashboard | Grove</title>
      <h1 className="text-page">Dashboard</h1>
      <div className="relative mt-7 flex min-h-56 items-center overflow-hidden rounded-3xl bg-banner px-7 sm:px-10">
        <img src={hills} alt="" className="absolute right-0 bottom-0 w-3/4 lg:w-3/5" />
        <div className="relative mb-20 sm:mb-12 lg:mb-0">
          <p className="font-serif text-4xl tracking-tight lg:text-5xl">Welcome to Grove</p>
          <p className="mt-3 text-accent">Your academic workspace.</p>
        </div>
      </div>
      <section className="mt-8" aria-label="Active classes">
        <div className="flex items-center justify-between">
          <h2 className="text-section">Active classes</h2>
          <Link className="py-3 text-accent hover:underline" to="/classes">Manage classes</Link>
        </div>
        {status || !active.length ? (
          <p className="text-muted">{status || 'No active classes yet.'}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {active.map(course => (
              <Link key={course.id} to={`/classes/${course.id}`}
                className="rounded-md border border-divider bg-surface p-3 hover:border-accent">
                <ClassName course={course} />
                <p className="mt-1 pl-5 text-secondary wrap-anywhere text-muted">{course.semester}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
      <h2 className="mt-10 mb-5 text-section">Quick access</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ name, path, icon: Icon, color, description }) => (
          <Link key={path} to={path} className="group rounded-2xl border border-divider bg-surface p-6 hover:border-accent">
            <div className="flex justify-between">
              <Icon size={46} className={'rounded-xl p-3 ' + color} aria-hidden />
              <ArrowUpRight size={19} className="text-muted group-hover:text-accent" aria-hidden />
            </div>
            <h3 className="mt-5 text-item">{name}</h3>
            <p className="mt-1 text-sm text-muted">{description}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
