import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValue, type MotionValue } from 'framer-motion'

interface ReelClock {
  /** Seconds into the reel, 0..duration. Updates every frame without re-rendering. */
  t: MotionValue<number>
  playing: boolean
  loops: number
  toggle: () => void
  restart: () => void
  seek: (seconds: number) => void
}

/**
 * A looping timeline clock. Every animated element in the reel derives from `t`,
 * so pausing and scrubbing stay perfectly in sync with the music.
 */
export function useReelClock(
  duration: number,
  options: { autoPlay: boolean; onWrap?: () => void },
): ReelClock {
  const t = useMotionValue(0)
  const [playing, setPlaying] = useState(options.autoPlay)
  const [loops, setLoops] = useState(0)
  const onWrap = useRef(options.onWrap)
  useEffect(() => {
    onWrap.current = options.onWrap
  }, [options.onWrap])

  useEffect(() => {
    if (!playing) return
    const frame = { last: performance.now(), raf: 0 }
    const tick = (now: number) => {
      const dt = (now - frame.last) / 1000
      frame.last = now
      let next = t.get() + dt
      if (next >= duration) {
        next -= duration
        setLoops((n) => n + 1)
        onWrap.current?.()
      }
      t.set(next)
      frame.raf = requestAnimationFrame(tick)
    }
    frame.raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.raf)
  }, [playing, duration, t])

  const toggle = useCallback(() => setPlaying((p) => !p), [])
  const restart = useCallback(() => {
    t.set(0)
    setPlaying(true)
    onWrap.current?.()
  }, [t])
  const seek = useCallback(
    (seconds: number) => {
      t.set(Math.min(Math.max(seconds, 0), duration - 0.001))
    },
    [t, duration],
  )

  return { t, playing, loops, toggle, restart, seek }
}
