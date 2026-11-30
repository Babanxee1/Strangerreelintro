import { motion, useTransform } from 'framer-motion'
import { PROFILE } from '@/profile'
import { backOut, initialsOf, SCENES, useMap, useProgress, useWindow, type Clock } from './utils'

function Reveal({ t, at, children, size, weight = 700 }: { t: Clock; at: number; children: string; size: string; weight?: number }) {
  const y = useMap(t, [at, at + 0.7], ['110%', '0%'])
  const out = useMap(t, [6.0, 6.35], ['0%', '-110%'])
  const yy = useTransform([y, out], ([a, b]) => (parseFloat(b as string) < 0 ? b : a) as string)
  return (
    <div className="overflow-hidden" style={{ paddingBottom: '0.08em' }}>
      <motion.div className="display leading-[1]" style={{ y: yy, fontSize: size, fontWeight: weight, color: 'var(--stage-ink)' }}>
        {children}
      </motion.div>
    </div>
  )
}

export function SceneMe({ t, photo }: { t: Clock; photo?: string }) {
  const { from, to } = SCENES.me
  const vis = useWindow(t, from, to, 0.05)
  const badgeScale = useMap(t, [3.3, 4.1], [0, 1], backOut)
  const badgeOut = useMap(t, [6.1, 6.5], [1, 0])
  const spin = useTransform(t, (v) => v * 90)
  const underline = useProgress(t, 4.4, 5.2)
  const pitch = useProgress(t, 4.7, 5.4)
  const role = useProgress(t, 4.2, 4.9)
  const out = useMap(t, [6.0, 6.4], [1, 0])

  return (
    <motion.div className="absolute inset-0 flex items-center" style={{ opacity: vis, padding: '0 7cqw', gap: '5cqw' }}>
      <motion.div
        className="relative shrink-0"
        style={{ width: '22cqw', height: '22cqw', scale: badgeScale, opacity: badgeOut }}
      >
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            rotate: spin,
            background: 'conic-gradient(from 0deg, #acc6e9, #1061a6, #0d1b2f, #acc6e9)',
          }}
        />
        <div
          className="absolute flex items-center justify-center rounded-full"
          style={{ inset: '0.9cqw', background: 'var(--stage-2)', overflow: 'hidden' }}
        >
          {photo ? (
            <img src={photo} alt="" className="size-full object-cover" />
          ) : (
            <span className="display font-bold" style={{ fontSize: '8cqw', color: 'var(--stage-ink)' }}>
              {initialsOf(PROFILE.name)}
            </span>
          )}
        </div>
      </motion.div>

      <div className="min-w-0 flex-1">
        <Reveal t={t} at={3.5} size="2.6cqw" weight={500}>
          I&apos;m
        </Reveal>
        <Reveal t={t} at={3.7} size="9cqw">
          {PROFILE.name}
        </Reveal>
        <svg viewBox="0 0 400 12" style={{ width: '38cqw', height: '1.4cqw', marginTop: '0.4cqw' }} aria-hidden>
          <motion.path
            d="M2 8 C 90 2, 200 12, 398 4"
            fill="none"
            stroke="#acc6e9"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ pathLength: underline, opacity: out }}
          />
        </svg>
        <motion.div
          className="mono inline-block rounded-full"
          style={{
            opacity: useTransform([role, out], ([a, b]) => (a as number) * (b as number)),
            y: useTransform(role, (v) => (1 - v) * 14),
            marginTop: '2cqw',
            padding: '0.7cqw 1.6cqw',
            fontSize: '1.7cqw',
            letterSpacing: '0.08em',
            background: 'rgba(172,198,233,0.16)',
            color: 'var(--stage-accent)',
            border: '1px solid rgba(172,198,233,0.4)',
          }}
        >
          {PROFILE.role.toUpperCase()}
        </motion.div>
        <motion.p
          style={{
            opacity: useTransform([pitch, out], ([a, b]) => (a as number) * (b as number)),
            y: useTransform(pitch, (v) => (1 - v) * 16),
            marginTop: '1.6cqw',
            fontSize: '2.1cqw',
            lineHeight: 1.35,
            color: 'var(--stage-ink)',
            maxWidth: '46cqw',
          }}
        >
          {PROFILE.pitch}
        </motion.p>
      </div>
    </motion.div>
  )
}
