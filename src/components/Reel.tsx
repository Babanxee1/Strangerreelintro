import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { Download, FolderDown, Loader2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useReelExport } from '@/hooks/useReelExport'
import { REEL_SECONDS } from '@/profile'
import { useReelClock } from '@/hooks/useReelClock'
import { ReelAudio } from '@/lib/reelAudio'
import { SceneHello } from './reel/SceneHello'
import { SceneMe } from './reel/SceneMe'
import { SceneSkills } from './reel/SceneSkills'
import { SceneCode } from './reel/SceneCode'
import { SceneCta } from './reel/SceneCta'
import { formatTimecode, SCENES, SCENE_LABELS, type Clock } from './reel/utils'

const WIPES = [3.1, 6.6, 10.2, 13.1]
const BEATS_PER_SECOND = 128 / 60

function Backdrop({ t }: { t: Clock }) {
  const gridX = useTransform(t, (v) => `${-v * 2.2}cqw`)
  const orbA = useTransform(t, (v) => `${20 + Math.sin(v * 0.55) * 18}cqw`)
  const orbAY = useTransform(t, (v) => `${6 + Math.cos(v * 0.7) * 8}cqw`)
  const orbB = useTransform(t, (v) => `${55 + Math.cos(v * 0.5) * 16}cqw`)
  const orbBY = useTransform(t, (v) => `${18 + Math.sin(v * 0.6) * 8}cqw`)
  const pulse = useTransform(t, (v) => 1 + 0.07 * Math.pow(1 - ((v * BEATS_PER_SECOND) % 1), 3))
  return (
    <>
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(172,198,233,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(172,198,233,0.07) 1px, transparent 1px)',
          backgroundSize: '5cqw 5cqw',
          backgroundPositionX: gridX,
        }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{ width: '46cqw', height: '46cqw', left: orbA, top: orbAY, scale: pulse, background: 'radial-gradient(circle, rgba(16,97,166,0.55), transparent 65%)', filter: 'blur(10px)' }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{ width: '38cqw', height: '38cqw', left: orbB, top: orbBY, scale: pulse, background: 'radial-gradient(circle, rgba(172,198,233,0.28), transparent 65%)', filter: 'blur(10px)' }}
      />
    </>
  )
}

function Wipe({ t, at }: { t: Clock; at: number }) {
  const a = useTransform(t, [at - 0.28, at, at + 0.28], ['-101%', '0%', '101%'], { clamp: true })
  const b = useTransform(t, [at - 0.22, at + 0.04, at + 0.34], ['-101%', '0%', '101%'], { clamp: true })
  return (
    <>
      <motion.div className="absolute inset-0" style={{ x: a, background: '#acc6e9' }} />
      <motion.div className="absolute inset-0" style={{ x: b, background: '#1061a6' }} />
    </>
  )
}

function Timecode({ t }: { t: Clock }) {
  const [text, setText] = useState(formatTimecode(0))
  useMotionValueEvent(t, 'change', (v) => setText(formatTimecode(v)))
  return <>{text}</>
}

function SceneChips({ t, onSeek }: { t: Clock; onSeek: (s: number) => void }) {
  const [active, setActive] = useState(0)
  useMotionValueEvent(t, 'change', (v) => {
    const keys = Object.keys(SCENES) as (keyof typeof SCENES)[]
    const idx = keys.findIndex((k) => v >= SCENES[k].from && v < SCENES[k].to)
    setActive((prev) => (idx >= 0 && idx !== prev ? idx : prev))
  })
  return (
    <div className="flex flex-wrap gap-1.5">
      {SCENE_LABELS.map((s, i) => (
        <button
          key={s.key}
          onClick={() => onSeek(SCENES[s.key].from + 0.05)}
          className="min-h-9 rounded-full px-3 text-xs font-semibold transition-colors"
          style={{
            background: i === active ? 'var(--accent)' : 'var(--surface-muted)',
            color: i === active ? '#fff' : 'var(--ink-2)',
          }}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}

export function Reel({ photo }: { photo?: string }) {
  const audio = useMemo(() => new ReelAudio(), [])
  const [sound, setSound] = useState(false)
  const soundRef = useRef(false)
  useEffect(() => {
    soundRef.current = sound
  }, [sound])
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  const clock = useReelClock(REEL_SECONDS, {
    autoPlay: !reducedMotion,
    onWrap: () => {
      if (soundRef.current) void audio.start(0)
    },
  })
  const { t, playing } = clock

  useEffect(() => () => audio.stop(), [audio])

  // Keep the music in step with play, pause and sound state.
  useEffect(() => {
    if (sound && playing) void audio.start(t.get())
    else audio.stop()
  }, [sound, playing, audio, t])

  const seek = useCallback(
    (s: number) => {
      clock.seek(s)
      if (soundRef.current && playing) void audio.start(s)
    },
    [clock, audio, playing],
  )

  const progress = useTransform(t, (v) => v / REEL_SECONDS)
  const scaleX = progress

  const exporter = useReelExport(photo)
  const busy = exporter.status === 'preparing' || exporter.status === 'rendering'

  return (
    <section className="glass overflow-hidden rounded-3xl p-2.5 sm:p-3" aria-label="15 second intro reel">
      <div
        className="relative w-full overflow-hidden rounded-2xl"
        style={{ aspectRatio: '16 / 9', containerType: 'inline-size', background: 'linear-gradient(160deg, #0d1b2f 0%, #0d1b2f 55%, #122d45 100%)' }}
      >
        <Backdrop t={t} />
        <SceneHello t={t} />
        <SceneMe t={t} photo={photo} />
        <SceneSkills t={t} />
        <SceneCode t={t} />
        <SceneCta t={t} />
        {WIPES.map((w) => (
          <Wipe key={w} t={t} at={w} />
        ))}

        <div className="mono pointer-events-none absolute left-0 right-0 top-0 flex items-center justify-between" style={{ padding: '2cqw 3cqw', fontSize: '1.3cqw', letterSpacing: '0.12em', color: 'rgba(249,250,243,0.7)' }}>
          <span className="flex items-center" style={{ gap: '0.7cqw' }}>
            <span className="rounded-full" style={{ width: '1cqw', height: '1cqw', background: playing ? '#e86d7a' : '#94a3b8' }} />
            <Timecode t={t} />
          </span>
          <span>ARC REEL / {REEL_SECONDS}S</span>
        </div>

        <div className="absolute bottom-0 left-0 right-0" style={{ height: '0.5cqw', background: 'rgba(255,255,255,0.12)' }}>
          <motion.div className="h-full origin-left" style={{ scaleX, background: '#acc6e9' }} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-1 pt-3">
        <SceneChips t={t} onSeek={seek} />
        <div className="flex items-center gap-1.5">
          <button
            onClick={clock.toggle}
            aria-label={playing ? 'Pause reel' : 'Play reel'}
            className="flex size-11 items-center justify-center rounded-full text-white transition-transform active:scale-95"
            style={{ background: 'var(--accent)' }}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <button
            onClick={() => {
              clock.restart()
            }}
            aria-label="Restart reel"
            className="flex size-11 items-center justify-center rounded-full transition-transform active:scale-95"
            style={{ background: 'var(--surface-muted)', color: 'var(--ink)' }}
          >
            <RotateCcw className="size-4" />
          </button>
          <button
            onClick={() => setSound((s) => !s)}
            aria-pressed={sound}
            className="flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-transform active:scale-95"
            style={{ background: sound ? 'var(--accent-hover)' : 'var(--surface-muted)', color: sound ? '#fff' : 'var(--ink)' }}
          >
            {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            {sound ? 'Music on' : 'Music off'}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 px-1 pb-1 pt-2">
        <button
          onClick={() => void exporter.start()}
          disabled={busy || !exporter.supported}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white transition-all hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          style={{ background: 'var(--accent)' }}
        >
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {exporter.status === 'preparing' ? 'Preparing...' : `Rendering video ${Math.round(exporter.progress * 100)}%`}
            </>
          ) : (
            <>
              <Download className="size-4" /> {exporter.result ? 'Render and download again' : 'Download reel as video'}
            </>
          )}
        </button>
        <p className="text-xs text-pretty" style={{ color: exporter.error ? 'var(--danger)' : 'var(--muted)' }}>
          {exporter.error ??
            (busy
              ? 'Rendering takes 15 seconds. Keep this tab open and visible.'
              : 'Makes a 15-second video with your picture and the music, then lets you save it to your computer.')}
        </p>
        {exporter.result && (
          <div className="glass-inner flex flex-col gap-3 rounded-2xl p-3">
            <video src={exporter.result.url} controls playsInline className="w-full rounded-xl" style={{ aspectRatio: '16 / 9', background: '#0d1b2f' }} />
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => void exporter.saveToComputer()}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-white transition-transform active:scale-95"
                style={{ background: 'var(--accent-hover)' }}
              >
                <Download className="size-4" /> Save to my computer
              </button>
              <button
                onClick={() => void exporter.saveProject()}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-transform active:scale-95"
                style={{ background: 'var(--surface-muted)', color: 'var(--ink)' }}
              >
                <FolderDown className="size-4" /> Save to project files
              </button>
            </div>
            {exporter.projectPath && (
              <p className="text-xs text-pretty" style={{ color: 'var(--success)' }}>
                Saved in your project as <span className="mono">{exporter.projectPath}</span>. Open the Code panel, find it in the file tree and download it, or use Download Code.
              </p>
            )}
            {exporter.note && (
              <p className="text-xs text-pretty" style={{ color: 'var(--muted)' }}>
                {exporter.note}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
