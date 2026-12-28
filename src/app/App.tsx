import { Classes, Workspace } from '../classes/Classes'
import { Assignments } from '../planner/Assignments'
import { Calendar } from '../planner/Calendar'
import { Settings } from '../pages/Settings'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../layouts/AppLayout'
import { Dashboard } from '../pages/Dashboard'
import { Placeholder } from '../pages/Placeholder'
import { sections } from './sections'

const pages = new Map([
  ['/classes', <Classes />],
  ['/assignments', <Assignments />],
  ['/calendar', <Calendar />],
  ['/settings', <Settings />],
])

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="/classes/:id" element={<Workspace />} />
        {sections.map(section => (
          <Route key={section.path} path={section.path}
            element={pages.get(section.path) ?? <Placeholder section={section} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
