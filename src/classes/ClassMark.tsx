import { createElement, useEffect, useState } from 'react'
import { BookOpen } from 'lucide-react'
import { icons, subjects } from './icons'
import { images } from './images'
import type { Identity } from './repository'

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
    <span aria-hidden className={'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm border-l-[3px] align-middle text-ink ' +
      (small ? 'size-5' : 'size-7')}
      style={{ borderColor: color, backgroundColor: `color-mix(in srgb, ${color} 16%, var(--surface))` }}>
      {src && src !== broken
        ? <img src={src} alt="" className="size-full object-cover" onError={() => setBroken(src)} />
        : createElement(Icon, { size: small ? 14 : 17, strokeWidth: 1.75 })}
    </span>
  )
}
