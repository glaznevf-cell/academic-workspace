import { Classes, Workspace } from '../classes/Classes'
import { Settings } from '../pages/Settings'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../layouts/AppLayout'
import { Dashboard } from '../pages/Dashboard'
import { Placeholder } from '../pages/Placeholder'
import { sections } from './sections'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="/classes" element={<Classes />} />
        <Route path="/classes/:id" element={<Workspace />} />
        {sections.filter(section => section.path !== '/classes').map(section => (
          <Route key={section.path} path={section.path} element={section.path === '/settings' ? <Settings /> : <Placeholder section={section} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
