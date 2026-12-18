import type { Product } from '../../types'

export type Pt = { x: number; y: number }
export type Prep = { url: string; w: number; h: number; auto: boolean }
export type Room = { url: string; w: number; h: number }
export type Step = 'upload' | 'calibrate' | 'place'

export const MAX_ROOM = 2000
export const PRESETS: [string, string][] = [['Ancho de puerta ≈ 80', '80'], ['Alto de puerta ≈ 205', '205']]
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image()
    i.crossOrigin = 'anonymous'
    i.onload = () => res(i)
    i.onerror = () => rej(new Error('img'))
    i.src = src
  })
}

/** Quita el fondo uniforme: inunda desde los bordes los píxeles parecidos al color de las esquinas. */
export function floodCut(img: ImageData, tol: number) {
  const { width: w, height: h, data: d } = img
  let r = 0, g = 0, b = 0
  for (const i of [0, w - 1, (h - 1) * w, h * w - 1]) { r += d[i * 4]; g += d[i * 4 + 1]; b += d[i * 4 + 2] }
  r /= 4; g /= 4; b /= 4
  const near = (i: number) => Math.hypot(d[i * 4] - r, d[i * 4 + 1] - g, d[i * 4 + 2] - b) <= tol
  const seen = new Uint8Array(w * h)
  const stack: number[] = []
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const i = stack.pop()!
    if (seen[i]) continue
    seen[i] = 1
    if (!near(i)) continue
    d[i * 4 + 3] = 0
    const x = i % w, y = (i / w) | 0
    if (x > 0) stack.push(i - 1)
    if (x < w - 1) stack.push(i + 1)
    if (y > 0) stack.push(i - w)
    if (y < h - 1) stack.push(i + w)
  }
}

/** Recorta los márgenes transparentes para que el ancho de la imagen sea el ancho real del mueble. */
export function trim(c: HTMLCanvasElement): HTMLCanvasElement {
  const { width: w, height: h } = c
  const d = c.getContext('2d')!.getImageData(0, 0, w, h).data
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (d[(y * w + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 < 0) return c
  const o = document.createElement('canvas')
  o.width = x1 - x0 + 1; o.height = y1 - y0 + 1
  o.getContext('2d')!.drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height)
  return o
}

export async function prepare(p: Product, tol: number): Promise<Prep> {
  let img: HTMLImageElement
  let auto = false
  try { img = await loadImg(`/products/cutout/${p.slug}.png`) } catch { img = await loadImg(p.image_url); auto = true }
  const s = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, c.width, c.height)
  if (auto) { const id = ctx.getImageData(0, 0, c.width, c.height); floodCut(id, tol); ctx.putImageData(id, 0, 0) }
  const t = trim(c)
  return { url: t.toDataURL('image/png'), w: t.width, h: t.height, auto }
}

export async function processRoom(file: File): Promise<Room> {
  let bmp: ImageBitmap
  try { bmp = await createImageBitmap(file) } catch { throw new Error('Formato no compatible. Usa JPG, PNG o WebP.') }
  const s = Math.min(1, MAX_ROOM / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo procesar la imagen.'))), 'image/jpeg', 0.92))
  return { url: URL.createObjectURL(blob), w: c.width, h: c.height }
}

export function startDrag(e: React.PointerEvent, k: number, move: (dx: number, dy: number) => void) {
  e.preventDefault(); e.stopPropagation()
  const sx = e.clientX, sy = e.clientY
  const mv = (ev: PointerEvent) => move((ev.clientX - sx) / k, (ev.clientY - sy) / k)
  const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up) }
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up)
}

