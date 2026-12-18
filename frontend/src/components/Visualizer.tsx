import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Product, VisualizeResult } from '../types'
import { visualize } from '../api'
import { thumbnail } from '../lib'
import { useStore } from '../store'
import CompareSlider from './CompareSlider'
import { Button, IconCheck, IconDownload, IconSpark, IconWarn } from './ui'
import { Disclaimer, Dropzone, FitBanner, PhotoTips, PieceCard, fieldCls } from './visualize/ui'

type Status = 'idle' | 'loading' | 'blocked' | 'done' | 'error'

async function shrink(file: File, max = 1600): Promise<Blob> {
  let bmp: ImageBitmap
  try { bmp = await createImageBitmap(file) } catch { throw new Error('Formato no compatible. Usa JPG, PNG o WebP.') }
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo procesar la imagen.'))), 'image/jpeg', 0.88))
}

/** Visualización con IA (Gemini): el servidor integra la pieza en tu foto. */
export default function Visualizer({ product }: { product: Product }) {
  const { addHistory } = useStore()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [d, setD] = useState({ width_cm: '', depth_cm: '', height_cm: '' })
  const [placement, setPlacement] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<VisualizeResult | null>(null)
  const [error, setError] = useState('')
  const [stageIdx, setStageIdx] = useState(0)

  const stages = ['Leyendo tu fotografía', 'Interpretando el espacio y la luz', `Colocando ${product.name}`, 'Ajustando sombras y reflejos']

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  useEffect(() => {
    if (status !== 'loading') return
    setStageIdx(0)
    const t = setInterval(() => setStageIdx((n) => Math.min(n + 1, stages.length - 1)), 6500)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  function pick(f: File) {
    if (!f.type.startsWith('image/')) { setError('Selecciona un archivo de imagen.'); setStatus('error'); return }
    setFile(f); setPreview(URL.createObjectURL(f)); setStatus('idle'); setError(''); setResult(null)
  }

  async function run(force = false) {
    if (!file) return
    setStatus('loading'); setError(''); setResult(null)
    try {
      const fd = new FormData()
      fd.append('product_id', product.slug)
      fd.append('image', await shrink(file), 'room.jpg')
      ;(Object.keys(d) as (keyof typeof d)[]).forEach((k) => d[k] && fd.append(k, d[k]))
      if (placement.trim()) fd.append('placement', placement.trim())
      if (force) fd.append('force', 'true')
      const r = await visualize(fd)
      setResult(r); setStatus(r.blocked ? 'blocked' : 'done')
      if (!r.blocked && r.image) {
        thumbnail(`data:${r.mime};base64,${r.image}`).then((image) => addHistory({ slug: product.slug, name: product.name, image, mode: 'ai' })).catch(() => {})
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error inesperado.'); setStatus('error')
    }
  }

  const loading = status === 'loading'
  const done = status === 'done' && result?.image
  const src = done ? `data:${result.mime};base64,${result.image}` : ''
  const label = (k: keyof typeof d, t: string, ph: number) => (
    <label className="text-xs text-ink-mute">{t}
      <input inputMode="decimal" className={`${fieldCls} mt-1`} placeholder={String(ph)} value={d[k]} disabled={loading}
        onChange={(e) => setD({ ...d, [k]: e.target.value.replace(/[^\d.,]/g, '') })} />
    </label>
  )

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)] lg:gap-12">
      {/* Izquierda */}
      <div>
        {done ? (
          <CompareSlider before={preview} after={src} beforeAlt="Tu espacio original" afterAlt={`Tu espacio con ${product.name}, generado por IA`} afterLabel="Con IA" intro />
        ) : !preview ? (
          <Dropzone onFile={pick} />
        ) : (
          <div className="relative overflow-hidden bg-linen ring-1 ring-ink/10">
            <img src={preview} alt="Tu espacio" className="block max-h-[560px] w-full object-cover" />
            <AnimatePresence>
              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-hidden bg-olive-deep/70 backdrop-blur-[2px]">
                  <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(247,243,235,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(247,243,235,.12)_1px,transparent_1px)] [background-size:36px_36px]" />
                  <motion.div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-ivory/25 to-transparent"
                    animate={{ top: ['-20%', '100%'] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />
                  <div className="absolute inset-0 grid place-items-center p-6 text-center text-ivory">
                    <div>
                      <AnimatePresence mode="wait">
                        <motion.p key={stageIdx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="font-display text-4xl leading-tight">{stages[stageIdx]}…</motion.p>
                      </AnimatePresence>
                      <p className="mt-3 text-sm text-ivory/70">Suele tardar entre 10 y 40 segundos</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        {done && <p className="mt-3 text-sm text-ink-mute">Arrastra el control para comparar tu espacio antes y después.</p>}
      </div>

      {/* Derecha */}
      <div className="space-y-6">
        {done && result ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <div>
              <h3 className="text-3xl leading-tight">{product.name} en tu espacio</h3>
              <p className="mt-1 text-sm text-ink-mute">Guardado en tu historial de este navegador.</p>
            </div>
            <FitBanner fit={result.fit} />
            <Disclaimer>{result.disclaimer}</Disclaimer>
            <div className="space-y-3">
              <a href={src} download={`morada-${product.slug}.${result.mime?.includes('png') ? 'png' : 'jpg'}`}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-olive px-6 py-3.5 text-[15px] font-medium text-ivory transition hover:bg-olive-deep"><IconDownload width={18} height={18} />Descargar imagen</a>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" size="sm" onClick={() => run()} icon={<IconSpark width={16} height={16} />}>Otra versión</Button>
                <Button variant="outline" size="sm" onClick={() => { setStatus('idle'); setResult(null) }}>Cambiar datos</Button>
              </div>
            </div>
          </motion.div>
        ) : (
          <>
            <div>
              <h3 className="text-3xl leading-tight">{preview ? 'Cuéntanos del espacio' : 'Sube una foto de tu espacio'}</h3>
              <p className="mt-2 text-ink-soft">La IA integra la pieza en tu fotografía, con su luz y sus sombras. Tu foto se envía al servidor para generarla.</p>
            </div>
            <PieceCard p={product} />

            {!preview && (<div><p className="mb-3 text-sm font-medium">Qué foto funciona mejor</p><PhotoTips /></div>)}

            {preview && (
              <fieldset disabled={loading} className="space-y-4">
                <legend className="text-sm font-medium">Medidas libres del hueco <span className="font-normal text-ink-mute">(opcional, en cm)</span></legend>
                <div className="grid grid-cols-3 gap-3">
                  {label('width_cm', 'Ancho', product.width_cm)}{label('depth_cm', 'Fondo', product.depth_cm)}{label('height_cm', 'Alto', product.height_cm)}
                </div>
                <p className="text-xs leading-relaxed text-ink-mute">Mide el espacio donde irá la pieza: ancho de pared libre, fondo hacia la habitación y altura hasta el techo. Si lo indicas, comprobamos si cabe antes de generar.</p>
                <label className="block text-xs text-ink-mute">¿Dónde lo quieres? <span className="text-ink-mute/70">(opcional)</span>
                  <input className={`${fieldCls} mt-1`} maxLength={300} placeholder="Junto a la ventana, contra la pared del fondo…" value={placement} onChange={(e) => setPlacement(e.target.value)} />
                </label>
              </fieldset>
            )}

            <AnimatePresence initial={false}>
              {status === 'blocked' && result && (
                <motion.div key="b" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="space-y-3 border border-clay/40 bg-clay/10 p-4">
                    <p className="flex items-center gap-2 font-medium"><IconWarn width={18} height={18} />No lo generamos como si encajara</p>
                    <FitBanner fit={result.fit} />
                    <p className="text-sm text-ink-soft">Puedes corregir las medidas, elegir otro mueble o ver una versión ilustrativa a escala real, donde se notará que no cabe.</p>
                    <Button variant="outline" size="sm" onClick={() => run(true)}>Generar igualmente (ilustrativa)</Button>
                  </div>
                </motion.div>
              )}
              {status === 'error' && (
                <motion.p key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="alert" className="border border-clay/40 bg-clay/10 p-3 text-sm">{error}</motion.p>
              )}
            </AnimatePresence>

            {loading && (
              <ol className="space-y-2.5 text-sm" aria-live="polite">
                {stages.map((s, i) => (
                  <li key={s} className={`flex items-center gap-3 transition ${i > stageIdx ? 'text-ink-mute/60' : ''}`}>
                    <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${i < stageIdx ? 'bg-olive text-ivory' : i === stageIdx ? 'border border-olive' : 'border border-ink/20'}`}>
                      {i < stageIdx ? <IconCheck width={12} height={12} /> : i === stageIdx ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-olive" /> : null}
                    </span>{s}
                  </li>
                ))}
              </ol>
            )}

            <div className="space-y-3">
              <Button className="w-full" disabled={!file || loading} onClick={() => run()} icon={<IconSpark width={18} height={18} />}>
                {loading ? 'Generando…' : status === 'error' ? 'Reintentar' : 'Generar visualización'}
              </Button>
              {preview && !loading && (
                <label className="block cursor-pointer text-center text-sm text-ink-mute underline-offset-4 hover:text-ink hover:underline">
                  Cambiar fotografía
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = '' }} />
                </label>
              )}
            </div>
            <Disclaimer>El resultado es ilustrativo y no garantiza las dimensiones físicas. Mide siempre antes de comprar.</Disclaimer>
          </>
        )}
      </div>
    </div>
  )
}
