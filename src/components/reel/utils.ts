import { cubicBezier, useTransform, type EasingFunction, type MotionValue } from 'framer-motion'

export type Clock = MotionValue<number>

export const expoOut = cubicBezier(0.16, 1, 0.3, 1)
export const backOut = cubicBezier(0.34, 1.56, 0.64, 1)
export const inOut = cubicBezier(0.65, 0, 0.35, 1)

/** 0 to 1 progress between two reel times, eased. */
export function useProgress(t: Clock, from: number, to: number, ease = expoOut): MotionValue<number> {
  return useTransform(t, [from, to], [0, 1], { clamp: true, ease })
}

/** Map reel time to any output range, clamped. */
export function useMap(t: Clock, input: number[], output: number[], ease?: EasingFunction): MotionValue<number>
export function useMap(t: Clock, input: number[], output: string[], ease?: EasingFunction): MotionValue<string>
export function useMap(
  t: Clock,
  input: number[],
  output: number[] | string[],
  ease: EasingFunction = expoOut,
): MotionValue<number> | MotionValue<string> {
  const mapped = useTransform(t, input, output as string[], { clamp: true, ease })
  return mapped
}

/** Scene visibility: fades in at `from`, holds, fades out at `to`. */
export function useWindow(t: Clock, from: number, to: number, fade = 0.2): MotionValue<number> {
  const input = [from - fade, from, to, to + fade]
  return useTransform(t, input, [0, 1, 1, 0], { clamp: true })
}

export const formatTimecode = (seconds: number): string => {
  const s = Math.floor(seconds)
  const f = Math.floor((seconds - s) * 30)
  return `00:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`
}

export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

/** Reel scene boundaries in seconds. */
export const SCENES = {
  hello: { from: 0, to: 3.1 },
  me: { from: 3.1, to: 6.6 },
  skills: { from: 6.6, to: 10.2 },
  code: { from: 10.2, to: 13.1 },
  cta: { from: 13.1, to: 15 },
} as const

export const SCENE_LABELS = [
  { key: 'hello', label: 'Hello' },
  { key: 'me', label: 'Me' },
  { key: 'skills', label: 'Craft' },
  { key: 'code', label: 'Code to docs' },
  { key: 'cta', label: 'Say hi' },
] as const
