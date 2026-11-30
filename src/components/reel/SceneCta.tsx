import { motion, useTransform } from 'framer-motion'
import { TokenUSDC } from '@web3icons/react'
import { PROFILE } from '@/profile'
import { backOut, SCENES, useMap, useWindow, type Clock } from './utils'

function Word({ t, at, children }: { t: Clock; at: number; children: string }) {
  const y = useMap(t, [at, at + 0.5], ['110%', '0%'])
  const op = useMap(t, [at, at + 0.3], [0, 1])
  return (
    <span className="inline-block overflow-hidden align-bottom" style={{ paddingBottom: '0.1em', marginRight: '0.28em' }}>
      <motion.span className="inline-block" style={{ y, opacity: op }}>
        {children}
      </motion.span>
    </span>
  )
}

function Ring({ t, delay }: { t: Clock; delay: number }) {
  const s = useTransform(t, (v) => 0.3 + (((v * 0.8 + delay) % 1) * 2.4))
  const o = useTransform(t, (v) => 0.5 * (1 - ((v * 0.8 + delay) % 1)))
  return (
    <motion.div
      className="absolute rounded-full"
      style={{ width: '30cqw', height: '30cqw', border: '1px solid #acc6e9', scale: s, opacity: o }}
    />
  )
}

export function SceneCta({ t }: { t: Clock }) {
  const { from, to } = SCENES.cta
  const vis = useWindow(t, from, to, 0.05)
  const words = PROFILE.cta.split(' ')
  const token = useMap(t, [13.5, 14.1], [0, 1], backOut)
  const tail = useMap(t, [14.7, 15], [1, 0])
  const bob = useTransform(t, (v) => Math.sin(v * 7) * 6)

  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ opacity: useTransform([vis, tail], ([a, b]) => (a as number) * (b as number)), padding: '0 8cqw' }}>
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        {[0, 0.33, 0.66].map((d) => (
          <Ring key={d} t={t} delay={d} />
        ))}
      </div>
      <motion.div style={{ scale: token, marginBottom: '2cqw' }} className="relative">
        <TokenUSDC variant="branded" size={72} />
      </motion.div>
      <h2 className="display relative font-bold leading-[1.05]" style={{ fontSize: '6.4cqw', color: 'var(--stage-ink)', maxWidth: '70cqw' }}>
        {words.map((w, i) => (
          <Word key={i} t={t} at={13.3 + i * 0.12}>
            {w}
          </Word>
        ))}
      </h2>
      <motion.div
        className="mono relative"
        style={{
          opacity: useMap(t, [14.1, 14.4], [0, 1]),
          y: bob,
          marginTop: '2.4cqw',
          fontSize: '1.8cqw',
          letterSpacing: '0.14em',
          color: 'var(--stage-accent)',
        }}
      >
        TIP IN USDC BELOW
      </motion.div>
    </motion.div>
  )
}
