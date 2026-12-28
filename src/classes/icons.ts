import {
  Atom, Binary, BookOpen, Brain, Calculator, ChartColumn, CodeXml, Cog, Dna,
  Dumbbell, Earth, FlaskConical, GraduationCap, Landmark, Languages, Leaf,
  Lightbulb, Microscope, Music, NotebookPen, Orbit, Palette, Pencil, Star,
  Telescope, Theater, Users, type LucideIcon,
} from 'lucide-react'

export const subjects = new Map<string, LucideIcon>([
  ['Mathematics', Calculator],
  ['English and Literature', BookOpen],
  ['History', Landmark],
  ['Social Sciences', Users],
  ['Physics', Atom],
  ['Chemistry', FlaskConical],
  ['Biology', Dna],
  ['Environmental Science', Leaf],
  ['Foreign Languages', Languages],
  ['Computer Science', CodeXml],
  ['Engineering', Cog],
  ['Business and Economics', ChartColumn],
  ['Music', Music],
  ['Visual Arts', Palette],
  ['Theater', Theater],
  ['Theology and Philosophy', Brain],
  ['Physical Education', Dumbbell],
  ['Other', GraduationCap],
])

export const icons = new Map<string, LucideIcon>([
  ...subjects, ['Binary', Binary], ['Globe', Earth], ['Idea', Lightbulb],
  ['Microscope', Microscope], ['Notebook', NotebookPen], ['Orbit', Orbit],
  ['Pencil', Pencil], ['Star', Star], ['Telescope', Telescope],
])
