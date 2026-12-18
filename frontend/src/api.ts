import type { Product, VisualizeResult } from './types'

/** Catálogo: API (Supabase o seed.json) y, si el backend no está encendido, products.json estático. */
export async function getProducts(): Promise<Product[]> {
  try {
    const r = await fetch('/api/products')
    if (r.ok) return await r.json()
  } catch { /* sin backend: usamos el catálogo estático */ }
  const r = await fetch('/products.json')
  if (!r.ok) throw new Error('No se pudo cargar el catálogo.')
  return r.json()
}

/** Indica si el servidor tiene Gemini configurado (para ofrecer el modo IA). */
export async function getHealth(): Promise<{ gemini: boolean } | null> {
  try {
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), 2500)
    const r = await fetch('/api/health', { signal: ctl.signal })
    clearTimeout(t)
    return r.ok ? await r.json() : null
  } catch { return null }
}

export async function visualize(fd: FormData): Promise<VisualizeResult> {
  const r = await fetch('/api/visualize', { method: 'POST', body: fd })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Algo salió mal. Inténtalo de nuevo.')
  return j
}
