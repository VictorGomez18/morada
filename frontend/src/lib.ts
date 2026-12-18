import type { Fit, Product } from './types'

export const eur = (n: number) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

/** Compara las medidas libres del hueco con las del producto (misma lógica que el backend). */
export function fitCheck(p: { width_cm: number; depth_cm?: number; height_cm: number }, w?: number, h?: number): Fit {
  const f: Fit = { verdict: 'unknown', messages: [], guaranteed: false }
  if (!w && !h) {
    f.messages = ['Indica el ancho (y el alto) libres del hueco para comprobar si el mueble cabe.']
    return f
  }
  f.verdict = 'fits'
  const check = (label: string, need: number, avail?: number) => {
    if (!avail) return
    const d = avail - need
    if (d < 0) {
      f.verdict = 'too_large'
      f.messages.push(`${label}: el mueble mide ${need} cm y solo dispones de ${avail} cm (faltan ${Math.round(-d)} cm).`)
    } else if (d < 10) {
      if (f.verdict !== 'too_large') f.verdict = 'tight'
      f.messages.push(`${label}: queda un margen de solo ${Math.round(d)} cm.`)
    } else f.messages.push(`${label}: sobran ${Math.round(d)} cm.`)
  }
  check('Ancho', p.width_cm, w)
  check('Alto', p.height_cm, h)
  return f
}
export const num = (v: string) => parseFloat(v.replace(',', '.')) || 0
export const dims = (p: Pick<Product, 'width_cm' | 'depth_cm' | 'height_cm'>) => `${p.width_cm} × ${p.depth_cm} × ${p.height_cm} cm`
export const TINTS = ['bg-linen', 'bg-olive-mist/70', 'bg-sand/55', 'bg-[#E4DED1]']
export const fmtDate = (t: number) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(t)

/** Reduce una imagen (data URL o URL) a un JPEG pequeño para el historial local. */
export async function thumbnail(src: string, max = 900): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = src
  })
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.8)
}
