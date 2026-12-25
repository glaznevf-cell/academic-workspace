import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import type { Section } from '../app/sections'

export function Placeholder({ section }: { section: Section }) {
  const { name, icon: Icon, color, description } = section
  return (
    <>
      <title>{name + ' | Grove'}</title>
      <Link to="/" className="inline-flex items-center gap-2 text-sm hover:underline">
        <ArrowLeft size={16} aria-hidden /> Dashboard
      </Link>
      <div className="mt-10">
        <Icon className={'rounded-xl p-3 ' + color} size={52} aria-hidden />
        <h1 className="mt-5 text-3xl font-semibold">{name}</h1>
        <p className="mt-3 text-slate-600">{description} · Coming soon</p>
      </div>
    </>
  )
}
