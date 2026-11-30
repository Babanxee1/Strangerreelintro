import { PROFILE, REEL_SECONDS } from '@/profile'
import {
  ACCENT, BODY, DISPLAY, H, INK, MONO, STAGE2, U, W,
  backOut, prog, setFont, setSpacing, win, wrapText, linear, type Ctx,
} from './draw'

function marqueeRow(ctx: Ctx, items: readonly string[], dir: 1 | -1, t: number, baseline: number): void {
  setFont(ctx, 700, 7.4, DISPLAY)
  setSpacing(ctx, -7.4 * U * 0.03)
  const gap = 2 * U
  const widths = items.map((s) => ctx.measureText(s).width + gap)
  const setW = widths.reduce((n, w) => n + w, 0)
  const shift = (((dir * -t * 7 * U) % setW) + setW) % setW
  let x = -shift - setW
  let i = 0
  while (x < W) {
    const idx = i % items.length
    if (idx % 2 === 0) {
      ctx.fillStyle = 'rgba(249,250,243,0.14)'
      ctx.fillText(items[idx], x, baseline)
    } else {
      ctx.strokeStyle = 'rgba(172,198,233,0.28)'
      ctx.lineWidth = 1
      ctx.strokeText(items[idx], x, baseline)
    }
    x += widths[idx]
    i += 1
  }
  setSpacing(ctx, 0)
}

export function drawSkills(ctx: Ctx, t: number): void {
  const a = win(t, 6.6, 10.2, 0.05)
  if (a <= 0) return
  ctx.save()
  ctx.globalAlpha = a
  const half = PROFILE.skills.length / 2
  marqueeRow(ctx, PROFILE.skills.slice(0, half), 1, t, 4 * U * 1.0 + 7.4 * U)
  marqueeRow(ctx, PROFILE.skills.slice(half), -1, t, 0.76 * H + 7.4 * U)

  const out = 1 - prog(t, 9.8, 10.1)
  const head = prog(t, 6.9, 7.5)
  const x0 = 7 * U
  ctx.globalAlpha = a * head * out
  ctx.fillStyle = ACCENT
  setFont(ctx, 400, 1.7, MONO)
  setSpacing(ctx, 2.6)
  ctx.fillText('WHAT I BRING', x0, 15.7 * U + (1 - head) * 12)
  setSpacing(ctx, 0)
  ctx.fillStyle = INK
  setFont(ctx, 700, 5.2, DISPLAY)
  setSpacing(ctx, -5.2 * U * 0.03)
  ctx.fillText('Clear systems.', x0, 21.6 * U + (1 - head) * 20)
  ctx.fillText('Clearer words.', x0, 27.2 * U + (1 - head) * 20)
  setSpacing(ctx, 0)

  PROFILE.stats.forEach((s, i) => {
    const at = 7.5 + i * 0.35
    const pop = prog(t, at, at + 0.55, backOut)
    if (pop <= 0) return
    const count = Math.round(s.value * prog(t, at, at + 1.3))
    const w = 20 * U
    const h = 11 * U
    const cx = x0 + i * (w + 1.8 * U) + w / 2
    const cy = 36.5 * U + h / 2
    ctx.save()
    ctx.globalAlpha = a * out
    ctx.translate(cx, cy)
    ctx.scale(pop, pop)
    ctx.fillStyle = 'rgba(13,27,47,0.82)'
    ctx.strokeStyle = 'rgba(172,198,233,0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect(-w / 2, -h / 2, w, h, 1.6 * U)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = INK
    setFont(ctx, 700, 5.8, DISPLAY)
    ctx.fillText(`${count}${s.suffix}`, -w / 2 + 2.4 * U, -h / 2 + 6.4 * U)
    ctx.fillStyle = ACCENT
    setFont(ctx, 400, 1.4, MONO)
    setSpacing(ctx, 1.4)
    ctx.fillText(s.label.toUpperCase(), -w / 2 + 2.4 * U, -h / 2 + 9.2 * U)
    setSpacing(ctx, 0)
    ctx.restore()
  })
  ctx.restore()
}

export function drawCode(ctx: Ctx, t: number): void {
  const a = win(t, 10.2, 13.1, 0.05)
  if (a <= 0) return
  const out = 1 - prog(t, 12.8, 13.1)
  ctx.save()

  // Editor window
  const w = prog(t, 10.3, 10.95)
  const wx = 6 * U
  const ww = 44 * U
  const wh = 27 * U
  const wy = (H - wh) / 2
  ctx.save()
  ctx.globalAlpha = a * w * out
  ctx.translate(wx + ww / 2, wy + wh / 2 + (1 - w) * 40)
  const sc = 0.94 + w * 0.06
  ctx.scale(sc, sc)
  ctx.translate(-ww / 2, -wh / 2)
  ctx.shadowColor = 'rgba(0,0,0,0.45)'
  ctx.shadowBlur = 40
  ctx.fillStyle = '#0a1524'
  ctx.beginPath()
  ctx.roundRect(0, 0, ww, wh, 1.6 * U)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = 'rgba(172,198,233,0.24)'
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  ctx.fillRect(0, 0, ww, 3.8 * U)
  ctx.fillStyle = 'rgba(172,198,233,0.4)'
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(2 * U + i * 1.7 * U, 1.9 * U, 0.5 * U, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#7d93b0'
  setFont(ctx, 400, 1.3, MONO)
  ctx.fillText('tip.ts', 7.6 * U, 2.3 * U)

  // Typed lines
  const TYPE_START = 10.55
  const TYPE_END = 12.2
  const total = PROFILE.snippet.reduce((n, l) => n + l.length, 0)
  const typed = Math.floor(total * prog(t, TYPE_START, TYPE_END, linear))
  setFont(ctx, 400, 1.9, MONO)
  let remaining = typed
  let cursorX = 2 * U
  let cursorY = 7 * U
  PROFILE.snippet.forEach((line, i) => {
    const shown = line.slice(0, Math.max(0, remaining))
    remaining -= line.length
    const y = 7 * U + i * 3.2 * U
    ctx.fillStyle = line.trim().startsWith('//') ? '#7d93b0' : '#e3ecf9'
    ctx.fillText(shown, 2 * U, y)
    if (remaining >= 0 || i === PROFILE.snippet.length - 1 || shown.length > 0) {
      cursorX = 2 * U + ctx.measureText(shown).width
      cursorY = y
    }
  })
  if (Math.floor(t * 3.5) % 2 === 0) {
    ctx.fillStyle = ACCENT
    ctx.fillRect(cursorX + 4, cursorY - 1.8 * U, 0.8 * U, 2.2 * U)
  }
  ctx.restore()

  // Arrow
  const ar = prog(t, 12.1, 12.5)
  ctx.save()
  ctx.globalAlpha = a * ar * out
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const ax = 52.4 * U
  const ay = H / 2
  const al = 6 * U
  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.lineTo(ax + al * ar, ay)
  ctx.moveTo(ax + al * ar - 10, ay - 8)
  ctx.lineTo(ax + al * ar, ay)
  ctx.lineTo(ax + al * ar - 10, ay + 8)
  ctx.stroke()
  ctx.restore()

  // Docs card
  const d = prog(t, 12.3, 12.9)
  const dx = 61.8 * U + (1 - d) * 40
  const dw = W - 6 * U - 61.8 * U
  const dh = 17 * U
  ctx.save()
  ctx.globalAlpha = a * d * out
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.roundRect(dx, (H - dh) / 2, dw, dh, 1.6 * U)
  ctx.fill()
  ctx.fillStyle = '#1061a6'
  setFont(ctx, 400, 1.3, MONO)
  setSpacing(ctx, 1.8)
  ctx.fillText('DOCS', dx + 2.4 * U, (H - dh) / 2 + 4.2 * U)
  setSpacing(ctx, 0)
  ctx.fillStyle = STAGE2
  setFont(ctx, 700, 2.8, DISPLAY)
  ctx.fillText('sendUsdc()', dx + 2.4 * U, (H - dh) / 2 + 8 * U)
  setFont(ctx, 400, 1.7, BODY)
  wrapText(ctx, PROFILE.docLine, dw - 4.8 * U).forEach((l, i) =>
    ctx.fillText(l, dx + 2.4 * U, (H - dh) / 2 + 11.4 * U + i * 2.4 * U),
  )
  ctx.restore()
  ctx.restore()
}

export function drawCta(ctx: Ctx, t: number): void {
  const a = win(t, 13.1, 15, 0.05) * (1 - prog(t, 14.7, 15))
  if (a <= 0) return
  ctx.save()
  ctx.globalAlpha = a
  const cx = W / 2
  const cy = H / 2

  for (const delay of [0, 0.33, 0.66]) {
    const phase = (t * 0.8 + delay) % 1
    ctx.strokeStyle = `rgba(172,198,233,${0.5 * (1 - phase)})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, 15 * U * (0.3 + phase * 2.4), 0, Math.PI * 2)
    ctx.stroke()
  }

  // USDC mark
  const tok = prog(t, 13.5, 14.1, backOut)
  const ty = cy - 14 * U
  ctx.save()
  ctx.translate(cx, ty)
  ctx.scale(tok, tok)
  ctx.fillStyle = '#2775ca'
  ctx.beginPath()
  ctx.arc(0, 0, 36, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 40px ${DISPLAY}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('$', 0, 2)
  ctx.restore()

  // Headline
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = INK
  setFont(ctx, 700, 6.4, DISPLAY)
  setSpacing(ctx, -6.4 * U * 0.03)
  const words = PROFILE.cta.split(' ')
  const lines = wrapText(ctx, PROFILE.cta, 70 * U)
  let wi = 0
  lines.forEach((line, li) => {
    const lw = ctx.measureText(line).width
    let x = cx - lw / 2
    const baseline = cy + 1 * U + li * 7 * U
    ctx.textAlign = 'left'
    for (const word of line.split(' ')) {
      const at = 13.3 + wi * 0.12
      const p = prog(t, at, at + 0.5)
      ctx.save()
      ctx.globalAlpha = a * prog(t, at, at + 0.3)
      ctx.beginPath()
      ctx.rect(x - 4, baseline - 6.4 * U * 0.95, W, 6.4 * U * 1.2)
      ctx.clip()
      ctx.fillText(word, x, baseline + (1 - p) * 6.4 * U * 1.1)
      ctx.restore()
      x += ctx.measureText(`${word} `).width
      wi += 1
    }
  })
  void words
  setSpacing(ctx, 0)

  ctx.textAlign = 'center'
  ctx.globalAlpha = a * prog(t, 14.1, 14.4)
  ctx.fillStyle = ACCENT
  setFont(ctx, 400, 1.8, MONO)
  setSpacing(ctx, 2.5)
  ctx.fillText('TIP IN USDC BELOW', cx, cy + 1 * U + lines.length * 7 * U + 2 * U + Math.sin(t * 7) * 6)
  setSpacing(ctx, 0)
  ctx.restore()
}

export function drawWipes(ctx: Ctx, t: number): void {
  for (const at of [3.1, 6.6, 10.2, 13.1]) {
    const bars: [number, number, string][] = [
      [at - 0.28, at + 0.28, '#acc6e9'],
      [at - 0.22, at + 0.34, '#1061a6'],
    ]
    bars.forEach(([from, to, color], i) => {
      if (t < from || t > to) return
      const mid = i === 0 ? at : at + 0.04
      const x = t < mid ? -W * (1 - (t - from) / (mid - from)) : W * ((t - mid) / (to - mid))
      ctx.fillStyle = color
      ctx.fillRect(x, 0, W, H)
    })
  }
}

export function drawHud(ctx: Ctx, t: number): void {
  const s = Math.floor(t)
  const f = Math.floor((t - s) * 30)
  const code = `00:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`
  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = 'rgba(249,250,243,0.7)'
  setFont(ctx, 400, 1.3, MONO)
  setSpacing(ctx, 1.5)
  ctx.fillText(code, 3 * U + 1.7 * U, 3.7 * U)
  ctx.textAlign = 'right'
  ctx.fillText(`ARC REEL / ${REEL_SECONDS}S`, W - 3 * U, 3.7 * U)
  setSpacing(ctx, 0)
  ctx.fillStyle = '#e86d7a'
  ctx.beginPath()
  ctx.arc(3 * U + 0.5 * U, 3.2 * U, 0.5 * U, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  ctx.fillRect(0, H - 0.5 * U, W, 0.5 * U)
  ctx.fillStyle = ACCENT
  ctx.fillRect(0, H - 0.5 * U, (W * t) / REEL_SECONDS, 0.5 * U)
  ctx.restore()
}
