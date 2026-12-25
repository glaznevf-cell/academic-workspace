import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { sections } from '../app/sections'
import hills from '../assets/hills.svg'

export function Dashboard() {
  return (
    <>
      <title>Dashboard | Grove</title>
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <div className="relative mt-7 flex min-h-56 items-center overflow-hidden rounded-3xl bg-[#e7efdb] px-7 sm:px-10">
        <img src={hills} alt="" className="absolute right-0 bottom-0 w-3/4 lg:w-3/5" />
        <div className="relative mb-20 sm:mb-12 lg:mb-0">
          <p className="font-serif text-4xl tracking-tight lg:text-5xl">Welcome to Grove</p>
          <p className="mt-3 text-forest">Your academic workspace.</p>
        </div>
      </div>
      <h2 className="mt-10 mb-5 text-xl font-semibold">Quick access</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ name, path, icon: Icon, color, description }) => (
          <Link key={path} to={path} className="group rounded-2xl border border-[#e3e6dc] bg-white p-6 hover:border-emerald-700">
            <div className="flex justify-between">
              <Icon size={46} className={'rounded-xl p-3 ' + color} aria-hidden />
              <ArrowUpRight size={19} className="text-gray-400 group-hover:text-forest" aria-hidden />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{name}</h3>
            <p className="mt-1 text-sm text-[#606e69]">{description}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
