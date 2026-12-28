import { useState } from 'react'
import { ClassMark } from './ClassMark'
import { icons, subjects } from './icons'
import { thumbnail } from './images'
import type { Course } from './repository'

export function Appearance({ course, disabled }: { course?: Course, disabled: boolean }) {
  const [subject, setSubject] = useState(course?.subject ?? '')
  const [color, setColor] = useState(() => course?.color ??
    getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())
  const [mode, setMode] = useState(course?.imageId ? 'Image' : course?.icon ? 'Icon' : 'Automatic')
  const [icon, setIcon] = useState(course?.icon ?? 'Star')
  const [preview, setPreview] = useState<string>()
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [removed, setRemoved] = useState(false)
  const imageId = !removed && mode === 'Image' && !preview ? course?.imageId : undefined
  const custom = mode === 'Icon' ? icon : undefined

  async function upload(file: File) {
    setProcessing(true)
    setError('')
    try {
      setPreview(await thumbnail(file))
    } catch (err) {
      setError(err instanceof Error && !(err instanceof DOMException) ? err.message : 'Unable to read this image.')
    } finally {
      setProcessing(false)
    }
  }

  function reset() {
    setMode('Automatic')
    setPreview(undefined)
    setRemoved(true)
    setError('')
  }

  return <>
    <label>Subject category (optional)
      <select className="mt-1 block w-full rounded-md border border-muted bg-workspace p-2"
        name="subject" value={subject} onChange={e => setSubject(e.target.value)}>
        <option value="">Unspecified</option>
        {[...subjects.keys()].map(name => <option key={name}>{name}</option>)}
      </select>
    </label>
    <fieldset disabled={disabled || processing} className="grid min-w-0 gap-3 border-t border-divider pt-2">
      <legend className="pr-2 text-item">Appearance</legend>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-secondary text-muted">
          <ClassMark course={{ color, subject, icon: custom, imageId }} preview={mode === 'Image' ? preview : undefined} /> Preview
        </span>
        <label className="flex items-center gap-2">Class color
          <input type="color" name="color" className="h-10 w-12 cursor-pointer" value={color}
            onChange={e => setColor(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-wrap gap-x-4">
        {['Automatic', 'Icon', 'Image'].map(option => (
          <label key={option} className="flex min-h-10 cursor-pointer items-center gap-1.5">
            <input type="radio" name="appearance" value={option} className="accent-accent"
              checked={option === mode} onChange={() => { setMode(option); setError('') }} />{option}
          </label>
        ))}
      </div>
      {mode === 'Icon' && <div className="grid grid-cols-6 gap-1 sm:grid-cols-9">
        {[...icons].map(([name, Icon]) => (
          <button key={name} type="button" aria-label={name} title={name} aria-pressed={name === icon}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-md hover:bg-hover aria-pressed:bg-selected aria-pressed:text-accent aria-pressed:ring-1"
            onClick={() => setIcon(name)}><Icon size={18} aria-hidden /></button>
        ))}
        <input type="hidden" name="icon" value={icon} />
      </div>}
      {mode === 'Image' && <>
        <label className="min-w-0">{preview || imageId ? 'Replace image' : 'Choose image'}
          <input className="my-1 block w-full text-secondary file:mr-2 file:rounded-md file:bg-hover file:p-2"
            type="file" accept="image/png,image/jpeg,image/webp" onChange={e => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) upload(file)
            }} />
          <span className="text-secondary text-muted">PNG, JPEG or WebP up to 5 MB. Cropped to a square.</span>
        </label>
        <input type="hidden" name="imageId" value={imageId ?? ''} />
        <input type="hidden" name="preview" value={preview ?? ''} />
        {error && <p role="alert">{error}</p>}
      </>}
      {mode !== 'Automatic' && <button type="button" className="cursor-pointer justify-self-start text-accent hover:underline" onClick={reset}>
        {mode === 'Image' ? 'Remove image and reset' : 'Reset to subject icon'}
      </button>}
    </fieldset>
    {processing && <p role="status">Preparing image…</p>}
  </>
}
