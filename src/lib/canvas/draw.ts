/** Shared helpers for drawing the reel onto a canvas (used for video export). */
export const W = 1280
export const H = 720
export const U = W / 100 // one "cqw", same unit the on-page reel uses

export const DISPLAY = '"Space Grotesk", sans-serif'
export const MONO = '"JetBrains Mono", Menlo, monospace'
export const BODY = '"DM Sans", sans-serif'

export const INK = '#f9faf3'
export const ACCENT = '#acc6e9'
export const STAGE2 = '#122d45'

export type Ctx = CanvasRenderingContext2D
type Ease = (x: number) => number

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x))
export const expoOut: Ease = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x))
export const backOut: Ease = (x) => {
  const c1 = 1.70158
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}
export const linear: Ease = (x) => x

/** Eased 0..1 progress between two reel times. */
export const prog = (t: number, a: number, b: number, ease: Ease = expoOut): number => ease(clamp01((t - a) / (b - a)))

/** Fades in before `from`, holds, fades out after `to`. */
export const win = (t: number, from: number, to: number, fade: number): number => {
  if (t < from - fade || t > to + fade) return 0
  if (t < from) return (t - (from - fade)) / fade
  if (t <= to) return 1
  return 1 - (t - to) / fade
}

export const setFont = (ctx: Ctx, weight: number, sizeU: number, family: string): void => {
  ctx.font = `${weight} ${sizeU * U}px ${family}`
}

export const setSpacing = (ctx: Ctx, px: number): void => {
  ;(ctx as Ctx & { letterSpacing?: string }).letterSpacing = `${px}px`
}

export function wrapText(ctx: Ctx, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Text that slides up out of a clipped line. `offset` is 0 at rest, +1 below, -1 above. */
export function clippedText(ctx: Ctx, text: string, x: number, baseline: number, fontPx: number, offset: number): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 8, baseline - fontPx * 0.95, W, fontPx * 1.2)
  ctx.clip()
  ctx.fillText(text, x, baseline + offset * fontPx * 1.1)
  ctx.restore()
}
