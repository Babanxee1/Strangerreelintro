import { motion, useTransform } from 'framer-motion'
import { PROFILE } from '@/profile'
import { backOut, SCENES, useMap, useProgress, useWindow, type Clock } from './utils'

function Letter({ t, char, index }: { t: Clock; char: string; index: number }) {
  const start = 0.25 + index * 0.09
  const y = useMap(t, [start, start + 0.7], ['115%', '0%'], backOut)
  const rot = useMap(t, [start, start + 0.7], [18, 0])
  // Letters slide out upward in the last third of the scene.
  const outStart = 2.55 + index * 0.04
  const yOut = useMap(t, [outStart, outStart + 0.45], ['0%', '-115%'])
  const yy = useTransform([y, yOut], ([a, b]) => (parseFloat(b as string) < 0 ? b : a) as string)
  return (
    <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
      <motion.span className="inline-block" style={{ y: yy, rotate: rot, transformOrigin: 'left bottom' }}>
        {char}
      </motion.span>
    </span>
  )
}

export function SceneHello({ t }: { t: Clock }) {
  const { from, to } = SCENES.hello
  const vis = useWindow(t, from, to, 0.05)
  const word = 'HELLO.'
  const sub = useProgress(t, 1.2, 1.9)
  const subOut = useMap(t, [2.6, 3.0], [1, 0])
  const subY = useTransform(sub, (v) => (1 - v) * 24)
  const lineW = useMap(t, [0.9, 1.9], ['0%', '100%'])
  const ring = useMap(t, [0, 3.1], [0.4, 2.4])
  const ringOpacity = useMap(t, [0, 0.4, 3.1], [0, 0.5, 0])

  return (
    <motion.div className="absolute inset-0 flex flex-col justify-center" style={{ opacity: vis, padding: '0 7cqw' }}>
      <motion.div
        className="absolute rounded-full border"
        style={{
          width: '70cqw',
          height: '70cqw',
          right: '-12cqw',
          top: '-14cqw',
          borderColor: 'rgba(172,198,233,0.5)',
          scale: ring,
          opacity: ringOpacity,
        }}
      />
      <div className="mono" style={{ fontSize: '1.6cqw', letterSpacing: '0.18em', color: 'var(--stage-accent)' }}>
        <motion.span style={{ opacity: useMap(t, [0.1, 0.5], [0, 1]) }}>INTRO REEL / 15 SEC</motion.span>
      </div>
      <h2
        className="display font-bold leading-[0.9]"
        style={{ fontSize: '19cqw', color: 'var(--stage-ink)', marginTop: '1.6cqw' }}
      >
        {word.split('').map((c, i) => (
          <Letter key={i} t={t} char={c} index={i} />
        ))}
      </h2>
      <motion.div
        className="rounded-full"
        style={{ height: '0.5cqw', width: lineW, background: 'var(--stage-accent)', marginTop: '1.4cqw', maxWidth: '38cqw' }}
      />
      <motion.p
        style={{
          opacity: useTransform([sub, subOut], ([a, b]) => (a as number) * (b as number)),
          y: subY,
          fontSize: '2.3cqw',
          color: 'var(--stage-ink)',
          marginTop: '2cqw',
          maxWidth: '50cqw',
        }}
      >
        A quick hello for {PROFILE.audience}.
      </motion.p>
    </motion.div>
  )
}
