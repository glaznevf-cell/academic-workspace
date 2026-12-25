import { LayoutDashboard, Trees } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { sections } from '../app/sections'

const navigation = [{ path: '/', name: 'Dashboard', icon: LayoutDashboard }, ...sections]

export function AppLayout() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-forest p-4 text-white md:w-60 md:shrink-0 md:p-5">
        <div className="flex items-center gap-3 px-3 text-2xl font-semibold tracking-tight md:mt-4">
          <Trees className="text-[#d4ee9b]" size={32} aria-hidden /> Grove
        </div>
        <nav aria-label="Workspace" className="mt-4 flex gap-1 overflow-auto p-1 md:mt-12 md:flex-col md:gap-2">
          {navigation.map(({ path, name, icon: Icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) =>
              'flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ' +
              (isActive ? 'bg-[#d4ee9b] text-forest' : 'text-white/85 hover:bg-white/10')
            }>
              <Icon size={19} aria-hidden /> {name}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-6xl min-w-0 p-5 sm:p-9 lg:p-14">
        <Outlet />
      </main>
    </div>
  )
}
