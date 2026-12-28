const formats = ['image/png', 'image/jpeg', 'image/webp']

export async function thumbnail(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) throw new Error('Choose an image up to 5 MB.')
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const signature = String.fromCharCode(...bytes)
  const matches = [
    signature.startsWith('\x89PNG\r\n\x1a\n'),
    signature.startsWith('\xff\xd8\xff'),
    signature.startsWith('RIFF') && signature.slice(8) === 'WEBP',
  ]
  if (!matches[formats.indexOf(file.type)]) throw new Error('Choose a valid PNG, JPEG or WebP image.')

  const bitmap = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const side = Math.min(bitmap.width, bitmap.height)
    canvas.width = canvas.height = Math.min(side, 96)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Unable to resize this image.')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2,
      side, side, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.8)
  } finally {
    bitmap.close()
  }
}

function access(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('grove.classImages', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('images')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      try {
        const tx = db.transaction('images', mode)
        const operation = action(tx.objectStore('images'))
        tx.oncomplete = () => resolve(operation.result)
        tx.onabort = () => reject(tx.error)
      } catch (error) {
        reject(error)
      } finally {
        db.close()
      }
    }
  })
}

export const images = {
  async get(id: string) {
    const value = await access('readonly', store => store.get(id))
    return typeof value === 'string' && /^data:image\/(webp|png);base64,/.test(value) ? value : undefined
  },
  async add(data: string) {
    const id = crypto.randomUUID()
    await access('readwrite', store => store.add(data, id))
    return id
  },
  async remove(id: string) {
    await access('readwrite', store => store.delete(id))
  },
}
