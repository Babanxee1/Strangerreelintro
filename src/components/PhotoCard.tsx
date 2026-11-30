import { useRef } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { PROFILE } from '@/profile'
import { initialsOf } from './reel/utils'

interface Props {
  photo: string | undefined
  error: string | null
  onUpload: (file: File | undefined) => void
  onRemove: () => void
}

export function PhotoCard({ photo, error, onUpload, onRemove }: Props) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <section className="glass flex items-center gap-4 rounded-3xl p-4" aria-label="Your photo">
      <div
        className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full"
        style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}
      >
        {photo ? (
          <img src={photo} alt="Your photo" className="size-full object-cover" />
        ) : (
          <span className="display text-xl font-bold" style={{ color: 'var(--ink-2)' }}>
            {initialsOf(PROFILE.name)}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
          {photo ? 'Your photo is in the reel' : 'Add your photo'}
        </div>
        <p className="text-xs text-pretty" style={{ color: 'var(--muted)' }}>
          It appears in the "Me" scene. Saved only in this browser.
        </p>
        {error && (
          <p className="mt-1 text-xs" style={{ color: 'var(--danger)' }}>
            {error}
          </p>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          onUpload(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => input.current?.click()}
          className="flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white transition-transform active:scale-95"
          style={{ background: 'var(--accent)' }}
        >
          <ImagePlus className="size-4" />
          {photo ? 'Change' : 'Upload'}
        </button>
        {photo && (
          <button
            onClick={onRemove}
            aria-label="Remove photo"
            className="flex size-11 items-center justify-center rounded-full transition-transform active:scale-95"
            style={{ background: 'var(--surface-muted)', color: 'var(--ink)' }}
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </section>
  )
}
