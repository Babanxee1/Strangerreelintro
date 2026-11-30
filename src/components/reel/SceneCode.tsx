import { motion, useTransform } from 'framer-motion'
import { PROFILE } from '@/profile'
import { SCENES, useMap, useProgress, useWindow, type Clock } from './utils'

const TYPE_START = 10.55
const TYPE_END = 12.2

function TypedLine({ t, text, start, end }: { t: Clock; text: string; start: number; end: number }) {
  const n = useMap(t, [start, end], [0, text.length], (p) => p)
  const shown = useTransform(n, (v) => text.slice(0, Math.floor(v)))
  const isComment = text.trim().startsWith('//')
  return (
    <div className="mono whitespace-pre" style={{ fontSize: '1.9cqw', lineHeight: 1.7, color: isComment ? '#7d93b0' : '#e3ecf9', minHeight: '3.2cqw' }}>
      <motion.span>{shown}</motion.span>
    </div>
  )
}

export function SceneCode({ t }: { t: Clock }) {
  const { from, to } = SCENES.code
  const vis = useWindow(t, from, to, 0.05)
  const win = useProgress(t, 10.3, 10.95)
  const out = useMap(t, [12.8, 13.1], [1, 0])
  const arrow = useProgress(t, 12.1, 12.5)
  const docs = useProgress(t, 12.3, 12.9)
  const total = PROFILE.snippet.reduce((n, l) => n + l.length, 0)
  const span = TYPE_END - TYPE_START
  const lines = PROFILE.snippet.map((text, i) => {
    const before = PROFILE.snippet.slice(0, i).reduce((n, l) => n + l.length, 0)
    return {
      text,
      start: TYPE_START + (before / total) * span,
      end: TYPE_START + ((before + text.length) / total) * span,
    }
  })
  const cursor = useTransform(t, (v) => (Math.floor(v * 3.5) % 2 === 0 ? 1 : 0))

  return (
    <motion.div className="absolute inset-0 flex items-center" style={{ opacity: vis, padding: '0 6cqw', gap: '2.4cqw' }}>
      <motion.div
        className="overflow-hidden rounded-2xl"
        style={{
          width: '44cqw',
          opacity: useTransform([win, out], ([a, b]) => (a as number) * (b as number)),
          y: useTransform(win, (v) => (1 - v) * 40),
          scale: useTransform(win, (v) => 0.94 + v * 0.06),
          background: '#0a1524',
          border: '1px solid rgba(172,198,233,0.24)',
          boxShadow: '0 3cqw 8cqw rgba(0,0,0,0.45)',
        }}
      >
        <div className="flex items-center" style={{ gap: '0.7cqw', padding: '1.2cqw 1.6cqw', background: 'rgba(255,255,255,0.05)' }}>
          {[0, 1, 2].map((i) => (
            <span key={i} className="rounded-full" style={{ width: '1cqw', height: '1cqw', background: 'rgba(172,198,233,0.4)' }} />
          ))}
          <span className="mono" style={{ marginLeft: '1cqw', fontSize: '1.3cqw', color: '#7d93b0' }}>
            tip.ts
          </span>
        </div>
        <div style={{ padding: '1.6cqw 2cqw 2cqw' }}>
          {lines.map((l, i) => (
            <TypedLine key={i} t={t} text={l.text} start={l.start} end={l.end} />
          ))}
          <motion.span className="inline-block" style={{ opacity: cursor, width: '0.8cqw', height: '2.2cqw', background: 'var(--stage-accent)' }} />
        </div>
      </motion.div>

      <motion.svg
        viewBox="0 0 60 24"
        style={{ width: '7cqw', opacity: useTransform([arrow, out], ([a, b]) => (a as number) * (b as number)) }}
        aria-hidden
      >
        <motion.path d="M2 12 H52 M42 4 L54 12 L42 20" fill="none" stroke="#acc6e9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: arrow }} />
      </motion.svg>

      <motion.div
        className="rounded-2xl"
        style={{
          flex: 1,
          opacity: useTransform([docs, out], ([a, b]) => (a as number) * (b as number)),
          x: useTransform(docs, (v) => (1 - v) * 40),
          padding: '2.4cqw',
          background: 'var(--stage-ink)',
          color: 'var(--stage-2)',
        }}
      >
        <div className="mono" style={{ fontSize: '1.3cqw', letterSpacing: '0.14em', color: '#1061a6' }}>
          DOCS
        </div>
        <div className="display font-bold" style={{ fontSize: '2.8cqw', marginTop: '0.6cqw' }}>
          sendUsdc()
        </div>
        <p style={{ fontSize: '1.7cqw', lineHeight: 1.4, marginTop: '1cqw' }}>{PROFILE.docLine}</p>
      </motion.div>
    </motion.div>
  )
}
