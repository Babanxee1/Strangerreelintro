import { motion, useTransform } from 'framer-motion'
import { PROFILE } from '@/profile'
import { backOut, SCENES, useMap, useProgress, useWindow, type Clock } from './utils'

function Row({ t, items, dir, speed, top }: { t: Clock; items: readonly string[]; dir: 1 | -1; speed: number; top: string }) {
  // Two copies so the row can travel half its width and loop seamlessly.
  const doubled = [...items, ...items, ...items, ...items]
  const x = useTransform(t, (v) => `${dir * -v * speed}cqw`)
  return (
    <div className="absolute left-0 right-0 overflow-hidden" style={{ top }}>
      <motion.div className="flex w-max items-center" style={{ x, gap: '2cqw' }}>
        {doubled.map((s, i) => (
          <span
            key={i}
            className="display whitespace-nowrap font-bold"
            style={{
              fontSize: '7.4cqw',
              color: i % 2 === 0 ? 'rgba(249,250,243,0.14)' : 'transparent',
              WebkitTextStroke: i % 2 === 0 ? '0' : '1px rgba(172,198,233,0.28)',
            }}
          >
            {s}
          </span>
        ))}
      </motion.div>
    </div>
  )
}

function Stat({ t, index, value, suffix, label }: { t: Clock; index: number; value: number; suffix: string; label: string }) {
  const at = 7.5 + index * 0.35
  const pop = useMap(t, [at, at + 0.55], [0, 1], backOut)
  const count = useMap(t, [at, at + 1.3], [0, value])
  const text = useTransform(count, (v) => `${Math.round(v)}${suffix}`)
  const out = useMap(t, [9.8, 10.1], [1, 0])
  return (
    <motion.div
      className="rounded-2xl"
      style={{
        scale: pop,
        opacity: out,
        padding: '2.2cqw 2.6cqw',
        background: 'rgba(13,27,47,0.78)',
        border: '1px solid rgba(172,198,233,0.28)',
        backdropFilter: 'blur(10px)',
        minWidth: '19cqw',
      }}
    >
      <motion.div className="display font-bold tabular-nums" style={{ fontSize: '6.4cqw', color: 'var(--stage-ink)', lineHeight: 1 }}>
        {text}
      </motion.div>
      <div className="mono" style={{ fontSize: '1.45cqw', letterSpacing: '0.1em', color: 'var(--stage-accent)', marginTop: '0.8cqw' }}>
        {label.toUpperCase()}
      </div>
    </motion.div>
  )
}

export function SceneSkills({ t }: { t: Clock }) {
  const { from, to } = SCENES.skills
  const vis = useWindow(t, from, to, 0.05)
  const head = useProgress(t, 6.9, 7.5)
  const out = useMap(t, [9.8, 10.1], [1, 0])
  const half = PROFILE.skills.length / 2
  const a = PROFILE.skills.slice(0, half)
  const b = PROFILE.skills.slice(half)

  return (
    <motion.div className="absolute inset-0" style={{ opacity: vis }}>
      <Row t={t} items={a} dir={1} speed={7} top="4%" />
      <Row t={t} items={b} dir={-1} speed={7} top="76%" />
      <div className="absolute inset-0 flex flex-col justify-center" style={{ padding: '0 7cqw' }}>
        <motion.div
          className="mono"
          style={{
            opacity: useTransform([head, out], ([x, y]) => (x as number) * (y as number)),
            y: useTransform(head, (v) => (1 - v) * 12),
            fontSize: '1.7cqw',
            letterSpacing: '0.16em',
            color: 'var(--stage-accent)',
          }}
        >
          WHAT I BRING
        </motion.div>
        <motion.div
          className="display font-bold"
          style={{
            opacity: useTransform([head, out], ([x, y]) => (x as number) * (y as number)),
            y: useTransform(head, (v) => (1 - v) * 20),
            fontSize: '5.2cqw',
            color: 'var(--stage-ink)',
            lineHeight: 1.05,
            margin: '1cqw 0 2.6cqw',
          }}
        >
          Clear systems.
          <br />
          Clearer words.
        </motion.div>
        <div className="flex" style={{ gap: '1.8cqw' }}>
          {PROFILE.stats.map((s, i) => (
            <Stat key={s.label} t={t} index={i} value={s.value} suffix={s.suffix} label={s.label} />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
