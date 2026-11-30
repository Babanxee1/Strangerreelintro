import { useCallback, useState } from 'react'

const KEY = 'intro-reel-photo'
const MAX_SIDE = 640

function load(): string | undefined {
  try {
    return localStorage.getItem(KEY) ?? undefined
  } catch {
    return undefined
  }
}

/** Crop to a centered square and shrink, so the saved picture stays small. */
async function toSquareDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const size = Math.min(side, MAX_SIDE)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.88)
}

export function usePhoto() {
  const [photo, setPhoto] = useState<string | undefined>(load)
  const [error, setError] = useState<string | null>(null)

  const upload = useCallback(async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file (JPG, PNG or WebP).')
      return
    }
    try {
      const url = await toSquareDataUrl(file)
      setPhoto(url)
      setError(null)
      try {
        localStorage.setItem(KEY, url)
      } catch {
        setError('Photo is shown, but could not be saved in this browser.')
      }
    } catch {
      setError('That image could not be read. Try another one.')
    }
  }, [])

  const remove = useCallback(() => {
    setPhoto(undefined)
    setError(null)
    try {
      localStorage.removeItem(KEY)
    } catch {
      // Nothing saved to remove.
    }
  }, [])

  return { photo, error, upload, remove }
}
