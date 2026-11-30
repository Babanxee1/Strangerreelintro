import { useCallback, useEffect, useRef, useState } from 'react'
import { REEL_SECONDS } from '@/profile'
import { ReelAudio } from '@/lib/reelAudio'
import { CANVAS_HEIGHT, CANVAS_WIDTH, loadAssets, renderReelFrame } from '@/lib/canvas/renderReel'

type Status = 'idle' | 'preparing' | 'rendering' | 'ready'

export interface ExportResult {
  url: string
  blob: Blob
  fileName: string
  mime: string
}

const MIME_CANDIDATES = [
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
]

export const exportSupported = (): boolean =>
  typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function'

/** True when the app runs inside another page (such as the Arc Studio preview), where browsers often block downloads. */
export const inFrame = (): boolean => window.self !== window.top

type SavePicker = (options: { suggestedName: string; types: { description: string; accept: Record<string, string[]> }[] }) => Promise<{
  createWritable: () => Promise<{ write: (data: Blob) => Promise<void>; close: () => Promise<void> }>
}>

function anchorDownload(url: string, fileName: string): void {
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
}

/**
 * Renders the reel (picture and music) straight to a video file. It draws each
 * frame to an offscreen canvas, so there is no screen-sharing prompt.
 */
export function useReelExport(photo: string | undefined) {
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ExportResult | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [projectPath, setProjectPath] = useState<string | null>(null)
  const lastUrl = useRef<string | null>(null)

  useEffect(
    () => () => {
      if (lastUrl.current) URL.revokeObjectURL(lastUrl.current)
    },
    [],
  )

  const saveToProject = useCallback(async (video: ExportResult): Promise<boolean> => {
    try {
      const res = await fetch(`/__save-export?name=${encodeURIComponent(video.fileName)}`, {
        method: 'POST',
        body: video.blob,
      })
      if (!res.ok) return false
      const data = (await res.json()) as { path?: string }
      if (!data.path) return false
      setProjectPath(data.path)
      return true
    } catch {
      return false
    }
  }, [])

  /** Opens a native "Save as" dialog when the browser allows it, otherwise a normal download. */
  const saveToComputer = useCallback(async () => {
    if (!result) return
    const picker = (window as Window & { showSaveFilePicker?: SavePicker }).showSaveFilePicker
    if (picker) {
      try {
        const handle = await picker({
          suggestedName: result.fileName,
          types: [{ description: 'Video', accept: { [result.mime]: [`.${result.fileName.split('.').pop() ?? 'mp4'}`] } }],
        })
        const writable = await handle.createWritable()
        await writable.write(result.blob)
        await writable.close()
        setNote('Saved to the place you chose.')
        return
      } catch (e) {
        if ((e as { name?: string } | null)?.name === 'AbortError') return
        // Not allowed here (for example inside a frame): fall back to a normal download.
      }
    }
    anchorDownload(result.url, result.fileName)
    setNote(
      inFrame()
        ? 'Your browser may block downloads inside the preview. If nothing appeared in Downloads, use Save to project files below, or deploy the app and download from its own tab.'
        : 'Download started. Check your Downloads folder.',
    )
  }, [result])

  const saveProject = useCallback(async () => {
    if (!result) return
    const ok = await saveToProject(result)
    setNote(
      ok
        ? null
        : 'Saving to the project only works while editing in Arc Studio. Use Save to my computer instead.',
    )
  }, [result, saveToProject])

  const start = useCallback(async () => {
    if (!exportSupported()) {
      setError('This browser cannot record video. Try Chrome, Edge, Firefox or Safari.')
      return
    }
    setError(null)
    setNote(null)
    setProjectPath(null)
    setStatus('preparing')
    if (lastUrl.current) {
      URL.revokeObjectURL(lastUrl.current)
      lastUrl.current = null
    }
    setResult(null)
    const audio = new ReelAudio({ monitor: false })
    try {
      const assets = await loadAssets(photo)
      const canvas = document.createElement('canvas')
      canvas.width = CANVAS_WIDTH
      canvas.height = CANVAS_HEIGHT
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('canvas')
      renderReelFrame(ctx, 0, assets)

      const stream = canvas.captureStream(30)
      const music = await audio.captureStream()
      music.getAudioTracks().forEach((track) => stream.addTrack(track))
      const mimeType = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m))
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 8_000_000 } : undefined)
      const chunks: Blob[] = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      const stopped = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve()
      })

      recorder.start(500)
      await audio.start(0)
      setStatus('rendering')
      const clock = { origin: performance.now() + 20, lastReport: 0 }
      await new Promise<void>((resolve) => {
        const frame = (now: number) => {
          const t = Math.max(0, (now - clock.origin) / 1000)
          if (t >= REEL_SECONDS) {
            renderReelFrame(ctx, REEL_SECONDS - 0.01, assets)
            resolve()
            return
          }
          renderReelFrame(ctx, t, assets)
          if (now - clock.lastReport > 100) {
            clock.lastReport = now
            setProgress(t / REEL_SECONDS)
          }
          requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      })
      await new Promise((r) => setTimeout(r, 200))
      recorder.stop()
      audio.stop()
      await stopped

      const mime = mimeType?.split(';')[0] ?? 'video/webm'
      const fileName = mime === 'video/mp4' ? 'intro-reel.mp4' : 'intro-reel.webm'
      const blob = new Blob(chunks, { type: mime })
      const url = URL.createObjectURL(blob)
      lastUrl.current = url
      const video: ExportResult = { url, blob, fileName, mime }
      setResult(video)
      setProgress(1)
      setStatus('ready')
      // Always keep a copy in the project while editing, since downloads can be blocked in the preview frame.
      void saveToProject(video)
    } catch {
      audio.stop()
      setStatus('idle')
      setError('Could not create the video. Try again, and keep this tab open while it renders.')
    }
  }, [photo, saveToProject])

  return {
    status,
    progress,
    error,
    result,
    note,
    projectPath,
    start,
    saveToComputer,
    saveProject,
    supported: exportSupported(),
  }
}
