import { useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Link } from 'react-router'

const themes = [
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
  { id: 'onyx', name: 'Onyx' },
  { id: 'midnight', name: 'Midnight Blue' },
] as const

type Theme = (typeof themes)[number]['id']

function ThemePreview({ theme }: { theme: Theme }) {
  return (
    <span data-theme={theme} aria-hidden className="flex h-24 overflow-hidden rounded-sm border border-divider bg-workspace">
      <span className="flex w-1/3 flex-col gap-2 border-r border-divider bg-sidebar px-1.5 py-3">
        <span className="h-1 w-2/3 rounded-sm bg-accent" />
        <span className="h-3 rounded-sm bg-selected" />
        <span className="h-1 w-3/4 rounded-sm bg-muted/50" />
        <span className="h-1 w-1/2 rounded-sm bg-muted/50" />
      </span>
      <span className="flex flex-1 flex-col gap-2 p-3">
        <span className="h-1.5 w-2/3 rounded-sm bg-ink" />
        <span className="mt-1 h-1 rounded-sm bg-muted/50" />
        <span className="h-1 w-3/4 rounded-sm bg-muted/50" />
        <span className="mt-auto h-3 w-1/2 rounded-sm bg-accent" />
      </span>
    </span>
  )
}

export function Settings() {
  const [theme, setTheme] = useState<Theme>(() =>
    themes.find(option => option.id === document.documentElement.dataset.theme)?.id ?? 'light'
  )
  const [temporary, setTemporary] = useState(false)

  function selectTheme(id: Theme) {
    document.documentElement.setAttribute('data-theme', id)
    setTheme(id)
    try {
      localStorage.setItem('grove.theme', id)
      setTemporary(false)
    } catch {
      setTemporary(true)
    }
  }

  return (
    <div className="max-w-3xl">
      <title>Settings | Grove</title>
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-accent hover:underline">
        <ArrowLeft size={16} aria-hidden /> Dashboard
      </Link>
      <h1 className="mt-2 border-b border-divider pb-5 text-page">Settings</h1>
      <fieldset className="mt-6">
        <legend className="text-section">Appearance</legend>
        <p className="mt-1 text-muted">Choose a theme for this browser.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {themes.map(({ id, name }) => (
            <label key={id} className="cursor-pointer rounded-lg border border-divider bg-surface p-2 hover:border-accent has-checked:border-accent has-checked:bg-selected">
              <input type="radio" name="appearance" value={id} checked={theme === id}
                onChange={() => selectTheme(id)} className="sr-only" />
              <ThemePreview theme={id} />
              <span className="mt-2 flex items-center justify-between gap-1 px-1 pb-1 text-item">
                {name}
                {theme === id && <Check size={16} className="shrink-0 text-accent" aria-hidden />}
              </span>
            </label>
          ))}
        </div>
        {temporary && <p role="status">Browser storage is unavailable. This theme applies until reload.</p>}
      </fieldset>
    </div>
  )
}
