import { BookOpen, CalendarDays, ClipboardList, FolderOpen, Settings, Sparkles } from 'lucide-react'

export const sections = [
  { path: '/classes', name: 'Classes', icon: BookOpen, color: 'bg-[#deefe2] text-[#2e7250]', description: 'Courses and class notes' },
  { path: '/assignments', name: 'Assignments', icon: ClipboardList, color: 'bg-[#fbe6d7] text-[#aa532c]', description: 'Tasks and due dates' },
  { path: '/calendar', name: 'Calendar', icon: CalendarDays, color: 'bg-[#e0ecfa] text-[#3e6994]', description: 'Your academic schedule' },
  { path: '/resources', name: 'Resources', icon: FolderOpen, color: 'bg-[#faf0cb] text-[#956e1c]', description: 'Files, links and readings' },
  { path: '/study', name: 'Study', icon: Sparkles, color: 'bg-[#eee5f9] text-[#7953a4]', description: 'Practice and review' },
  { path: '/settings', name: 'Settings', icon: Settings, color: 'bg-[#e7eceb] text-[#526b66]', description: 'Workspace preferences' },
] as const

export type Section = (typeof sections)[number]
