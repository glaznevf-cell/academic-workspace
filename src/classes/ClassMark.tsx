import { createElement, useEffect, useState } from 'react'
import { BookOpen } from 'lucide-react'
import { icons, subjects } from './icons'
import { images } from './images'
import type { Identity } from './repository'

// Keep the exact user color. Change the neutral beneath the tint only
// when a similar theme surface would hide the outline.
function iconBackground(color: string) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const channel = parseInt(color.slice(i, i + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const light = luminance > 0.23 ? 'color-mix(in srgb, var(--ink) 94%, var(--surface))' : 'var(--surface)'
  const dark = luminance < 0.24 ? 'var(--ink)' : 'var(--surface)'
  return `color-mix(in srgb, currentColor 12%, light-dark(${light}, ${dark}))`
}

export function ClassMark({ course, preview, small }: {
  course: Identity & { color: string }, preview?: string, small?: boolean
}) {
  const { imageId, subject, icon, color } = course
  const [loaded, setLoaded] = useState<{ id: string, data?: string }>()
  const [broken, setBroken] = useState<string>()
  useEffect(() => {
    if (!imageId) return
    let current = true
    images.get(imageId).then(data => {
      if (current) setLoaded({ id: imageId, data })
    }).catch(() => { /* Keep the subject fallback if IndexedDB is unavailable. */ })
    return () => { current = false }
  }, [imageId])

  const src = preview ?? (loaded?.id === imageId ? loaded?.data : undefined)
  const Icon = icons.get(icon ?? '') ?? subjects.get(subject ?? '') ?? BookOpen
  return (
    <span aria-hidden className={'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm border-l-[3px] align-middle ' +
      (small ? 'size-5' : 'size-7')}
      style={{ color, borderColor: color, backgroundColor: src && src !== broken ? undefined : iconBackground(color) }}>
      {src && src !== broken
        ? <img src={src} alt="" className="size-full object-cover" onError={() => setBroken(src)} />
        : createElement(Icon, { size: small ? 14 : 17, strokeWidth: 1.75 })}
    </span>
  )
}
