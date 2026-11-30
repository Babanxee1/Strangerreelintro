import { H, W, type Ctx } from './draw'
import { drawBackdrop, drawHello, drawMe, type Assets } from './sceneA'
import { drawCode, drawCta, drawHud, drawSkills, drawWipes } from './sceneB'

export type { Assets }

/** Draw one frame of the reel at time `t` (seconds) onto a 1280x720 canvas. */
export function renderReelFrame(ctx: Ctx, t: number, assets: Assets): void {
  ctx.clearRect(0, 0, W, H)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  drawBackdrop(ctx, t)
  drawHello(ctx, t)
  drawMe(ctx, t, assets)
  drawSkills(ctx, t)
  drawCode(ctx, t)
  drawCta(ctx, t)
  drawWipes(ctx, t)
  drawHud(ctx, t)
}

export const CANVAS_WIDTH = W
export const CANVAS_HEIGHT = H

/** Make sure the reel's fonts and the photo are ready before the first frame. */
export async function loadAssets(photoUrl: string | undefined): Promise<Assets> {
  await Promise.all([
    document.fonts.load('700 64px "Space Grotesk"'),
    document.fonts.load('500 64px "Space Grotesk"'),
    document.fonts.load('400 24px "JetBrains Mono"'),
    document.fonts.load('400 24px "DM Sans"'),
  ]).catch(() => undefined)
  let photo: HTMLImageElement | null = null
  if (photoUrl) {
    photo = new Image()
    photo.src = photoUrl
    try {
      await photo.decode()
    } catch {
      photo = null
    }
  }
  return { photo }
}
