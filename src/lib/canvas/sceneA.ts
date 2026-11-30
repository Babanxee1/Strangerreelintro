import { PROFILE } from '@/profile'
import {
  ACCENT, BODY, DISPLAY, H, INK, MONO, STAGE2, U, W,
  backOut, clippedText, prog, setFont, setSpacing, win, wrapText, type Ctx,
} from './draw'

export interface Assets {
  photo: HTMLImageElement | null
}

export function drawBackdrop(ctx: Ctx, t: number): void {
  const bg = ctx.createLinearGradient(0, 0, W * 0.45, H)
  bg.addColorStop(0, '#0d1b2f')
  bg.addColorStop(0.55, '#0d1b2f')
  bg.addColorStop(1, '#122d45')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  const step = 5 * U
  ctx.strokeStyle = 'rgba(172,198,233,0.07)'
  ctx.lineWidth = 1
  const ox = (-t * 2.2 * U) % step
  ctx.beginPath()
  for (let x = ox; x < W; x += step) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
  }
  for (let y = 0; y < H; y += step) {
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
  }
  ctx.stroke()

  const pulse = 1 + 0.07 * Math.pow(1 - ((t * (128 / 60)) % 1), 3)
  const orbs = [
    { x: (20 + Math.sin(t * 0.55) * 18) * U + 23 * U, y: (6 + Math.cos(t * 0.7) * 8) * U + 23 * U, r: 21 * U, c: 'rgba(16,97,166,0.55)' },
    { x: (55 + Math.cos(t * 0.5) * 16) * U + 19 * U, y: (18 + Math.sin(t * 0.6) * 8) * U + 19 * U, r: 17.5 * U, c: 'rgba(172,198,233,0.28)' },
  ]
  for (const o of orbs) {
    const r = o.r * pulse
    const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, r)
    g.addColorStop(0, o.c)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(o.x, o.y, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function drawHello(ctx: Ctx, t: number): void {
  const a = win(t, 0, 3.1, 0.05)
  if (a <= 0) return
  ctx.save()
  ctx.globalAlpha = a
  const x0 = 7 * U

  // Expanding ring
  const ringScale = 0.4 + (t / 3.1) * 2
  const ringAlpha = t < 0.4 ? (t / 0.4) * 0.5 : 0.5 * (1 - (t - 0.4) / 2.7)
  ctx.strokeStyle = `rgba(172,198,233,${Math.max(0, ringAlpha) * 0.9})`
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(W - 23 * U, 21 * U, 35 * U * ringScale, 0, Math.PI * 2)
  ctx.stroke()

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = ACCENT
  setFont(ctx, 400, 1.6, MONO)
  setSpacing(ctx, 3)
  ctx.globalAlpha = a * prog(t, 0.1, 0.5)
  ctx.fillText('INTRO REEL / 15 SEC', x0, 17 * U)
  setSpacing(ctx, 0)
  ctx.globalAlpha = a

  // Kinetic headline
  const fs = 19 * U
  setFont(ctx, 700, 19, DISPLAY)
  setSpacing(ctx, -fs * 0.03)
  ctx.fillStyle = INK
  let x = x0
  'HELLO.'.split('').forEach((c, i) => {
    const start = 0.25 + i * 0.09
    const inP = prog(t, start, start + 0.7, backOut)
    const outStart = 2.55 + i * 0.04
    const outP = prog(t, outStart, outStart + 0.45)
    const offset = outP > 0 ? -outP : 1 - inP
    clippedText(ctx, c, x, 33.5 * U, fs, offset)
    x += ctx.measureText(c).width
  })
  setSpacing(ctx, 0)

  // Underline and subline
  ctx.fillStyle = ACCENT
  ctx.beginPath()
  ctx.roundRect(x0, 36.2 * U, 38 * U * prog(t, 0.9, 1.9), 0.5 * U, 0.25 * U)
  ctx.fill()
  const sub = prog(t, 1.2, 1.9) * (1 - prog(t, 2.6, 3.0))
  ctx.globalAlpha = a * sub
  ctx.fillStyle = INK
  setFont(ctx, 400, 2.3, BODY)
  ctx.fillText(`A quick hello for ${PROFILE.audience}.`, x0, 41 * U + (1 - prog(t, 1.2, 1.9)) * 24)
  ctx.restore()
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

export function drawMe(ctx: Ctx, t: number, assets: Assets): void {
  const a = win(t, 3.1, 6.6, 0.05)
  if (a <= 0) return
  ctx.save()
  ctx.globalAlpha = a

  // Photo badge
  const cx = 18 * U
  const cy = H / 2
  const R = 11 * U
  const scale = prog(t, 3.3, 4.1, backOut)
  ctx.save()
  ctx.globalAlpha = a * (1 - prog(t, 6.1, 6.5))
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  ctx.rotate((t * 90 * Math.PI) / 180)
  const conic = ctx.createConicGradient(0, 0, 0)
  conic.addColorStop(0, '#acc6e9')
  conic.addColorStop(0.33, '#1061a6')
  conic.addColorStop(0.66, '#0d1b2f')
  conic.addColorStop(1, '#acc6e9')
  ctx.fillStyle = conic
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, Math.PI * 2)
  ctx.fill()
  ctx.rotate((-t * 90 * Math.PI) / 180)
  const inner = R - 0.9 * U
  ctx.fillStyle = STAGE2
  ctx.beginPath()
  ctx.arc(0, 0, inner, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  ctx.clip()
  if (assets.photo) {
    const s = Math.min(assets.photo.naturalWidth, assets.photo.naturalHeight)
    ctx.drawImage(
      assets.photo,
      (assets.photo.naturalWidth - s) / 2, (assets.photo.naturalHeight - s) / 2, s, s,
      -inner, -inner, inner * 2, inner * 2,
    )
  } else {
    ctx.fillStyle = INK
    setFont(ctx, 700, 8, DISPLAY)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(initials(PROFILE.name), 0, 0)
  }
  ctx.restore()
  ctx.restore()

  // Text column
  const x0 = 34 * U
  const out = prog(t, 6.0, 6.35)
  const slide = (at: number) => (out > 0 ? -out : 1 - prog(t, at, at + 0.7))
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = INK
  setFont(ctx, 500, 2.6, DISPLAY)
  clippedText(ctx, "I'm", x0, 18.4 * U, 2.6 * U, slide(3.5))
  setFont(ctx, 700, 9, DISPLAY)
  setSpacing(ctx, -9 * U * 0.03)
  clippedText(ctx, PROFILE.name, x0, 27.6 * U, 9 * U, slide(3.7))
  setSpacing(ctx, 0)

  // Hand-drawn underline
  const u = prog(t, 4.4, 5.2)
  ctx.save()
  ctx.globalAlpha = a * (1 - out)
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  const len = 40 * U
  ctx.setLineDash([len, len])
  ctx.lineDashOffset = len * (1 - u)
  ctx.beginPath()
  ctx.moveTo(x0, 29.6 * U)
  ctx.bezierCurveTo(x0 + 9 * U, 29 * U, x0 + 20 * U, 30.2 * U, x0 + 38 * U, 29.3 * U)
  ctx.stroke()
  ctx.restore()

  // Role pill
  const role = prog(t, 4.2, 4.9) * (1 - out)
  ctx.save()
  ctx.globalAlpha = a * role
  setFont(ctx, 400, 1.7, MONO)
  setSpacing(ctx, 1.4)
  const label = PROFILE.role.toUpperCase()
  const pw = ctx.measureText(label).width + 3.2 * U
  const py = 33 * U + (1 - prog(t, 4.2, 4.9)) * 14
  ctx.fillStyle = 'rgba(172,198,233,0.16)'
  ctx.strokeStyle = 'rgba(172,198,233,0.4)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(x0, py, pw, 3.7 * U, 1.85 * U)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ACCENT
  ctx.fillText(label, x0 + 1.6 * U, py + 2.5 * U)
  ctx.restore()

  // Pitch
  const pitch = prog(t, 4.7, 5.4) * (1 - out)
  ctx.save()
  ctx.globalAlpha = a * pitch
  ctx.fillStyle = INK
  setFont(ctx, 400, 2.1, BODY)
  setSpacing(ctx, 0)
  const lines = wrapText(ctx, PROFILE.pitch, 46 * U)
  lines.forEach((l, i) => ctx.fillText(l, x0, 39.5 * U + i * 2.9 * U + (1 - prog(t, 4.7, 5.4)) * 16))
  ctx.restore()
  ctx.restore()
}
