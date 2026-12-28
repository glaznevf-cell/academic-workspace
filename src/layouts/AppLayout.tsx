import { LayoutDashboard, Trees } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { sections } from '../app/sections'

const navigation = [{ path: '/', name: 'Dashboard', icon: LayoutDashboard }, ...sections]

export function AppLayout() {
  return (
    <div className="min-h-dvh md:flex">
      <aside className="border-divider bg-sidebar px-2 pt-3 pb-1 border-b md:sticky md:top-0 md:flex md:h-dvh md:w-56 md:shrink-0 md:flex-col md:border-r md:border-b-0 md:px-3 md:py-4">
        <div className="flex items-center gap-2 px-3 text-lg font-semibold tracking-tight">
          <Trees className="text-accent" size={21} strokeWidth={1.75} aria-hidden /> Grove
        </div>
        <nav aria-label="Workspace" className="mt-2 flex gap-0.5 overflow-auto p-1 md:mt-6 md:flex-1 md:flex-col">
          {navigation.map(({ path, name, icon: Icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) =>
              'flex min-h-11 shrink-0 items-center gap-2.5 rounded-md px-2 text-item md:min-h-9 md:last:mt-auto ' +
              (isActive ? 'bg-selected text-accent font-semibold' : 'text-muted hover:bg-hover hover:text-ink')
            }>
              <Icon size={17} strokeWidth={1.75} aria-hidden /> {name}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-7xl min-w-0 p-5 md:p-8 lg:px-10">
        <Outlet />
      </main>
    </div>
  )
}
