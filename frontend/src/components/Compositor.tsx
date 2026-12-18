import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Product } from '../types'
import { dims, fitCheck, num } from '../lib'
import { useStore } from '../store'
import { Button, IconCheck, IconClock, IconDownload, IconSpark } from './ui'
import { Disclaimer, Dropzone, FitBanner, PhotoTips, PieceCard, Slider, StepBar, fieldCls } from './visualize/ui'
import { PRESETS, Pt, Prep, Room, Step, clamp, loadImg, prepare, processRoom, startDrag } from './visualize/composite'

/** Compositor a escala: la pieza se coloca sobre tu foto con el tamaño real que da la referencia que marcas. */
export default function Compositor({ product }: { product: Product }) {
  const { addHistory } = useStore()
  const [step, setStep] = useState<Step>('upload')
  const [room, setRoom] = useState<Room | null>(null)
  const [error, setError] = useState('')
  const [line, setLine] = useState<{ a: Pt; b: Pt }>({ a: { x: 0, y: 0 }, b: { x: 0, y: 0 } })
  const [lineCm, setLineCm] = useState('203')
  const [prod, setProd] = useState<Prep | null>(null)
  const [prodErr, setProdErr] = useState('')
  const [tol, setTol] = useState(40)
  const [pos, setPos] = useState<Pt>({ x: 0, y: 0 })
  const [adj, setAdj] = useState(100)
  const [rot, setRot] = useState(0)
  const [flip, setFlip] = useState(false)
  const [sh, setSh] = useState(50)
  const [bright, setBright] = useState(100)
  const [cotas, setCotas] = useState(true)
  const [showOrig, setShowOrig] = useState(false)
  const [freeW, setFreeW] = useState('')
  const [freeH, setFreeH] = useState('')
  const [saved, setSaved] = useState(false)
  const [k, setK] = useState(0.3)
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    const t = setTimeout(() => {
      prepare(product, tol)
        .then((p) => { if (alive) { setProd(p); setProdErr('') } })
        .catch(() => { if (alive) setProdErr('No encontramos la foto de este mueble en /products/. Revisa el nombre del archivo.') })
    }, 120)
    return () => { alive = false; clearTimeout(t) }
  }, [product, tol])

  useEffect(() => {
    const el = stage.current
    if (!el || !room) return
    const upd = () => setK(el.clientWidth / room.w)
    upd()
    const ro = new ResizeObserver(upd)
    ro.observe(el)
    return () => ro.disconnect()
  }, [room, step])

  useEffect(() => () => { if (room) URL.revokeObjectURL(room.url) }, [room])

  async function pick(f: File) {
    try {
      const r = await processRoom(f)
      setRoom(r); setError(''); setShowOrig(false)
      setLine({ a: { x: r.w * 0.5, y: r.h * 0.2 }, b: { x: r.w * 0.5, y: r.h * 0.8 } })
      setPos({ x: r.w / 2, y: r.h * 0.8 })
      setStep('calibrate')
    } catch (e) { setError(e instanceof Error ? e.message : 'Error inesperado.') }
  }

  const len = Math.hypot(line.b.x - line.a.x, line.b.y - line.a.y)
  const cm = num(lineCm)
  const ppc = cm > 0 ? len / cm : 0
  const pw = prod ? product.width_cm * ppc * (adj / 100) : 0
  const ph = prod ? (pw * prod.h) / prod.w : 0
  const pctWidth = room && pw ? Math.round((pw / room.w) * 100) : 0
  const fit = fitCheck(product, num(freeW) || undefined, num(freeH) || undefined)

  const handle = (which: 'a' | 'b') => (e: React.PointerEvent) => {
    const base = line[which]
    startDrag(e, k, (dx, dy) => setLine((l) => ({ ...l, [which]: { x: clamp(base.x + dx, 0, room!.w), y: clamp(base.y + dy, 0, room!.h) } })))
  }

  async function render(scale = 1) {
    const [bg, fg] = await Promise.all([loadImg(room!.url), loadImg(prod!.url)])
    const c = document.createElement('canvas')
    c.width = Math.round(room!.w * scale); c.height = Math.round(room!.h * scale)
    const ctx = c.getContext('2d')!
    ctx.scale(scale, scale)
    ctx.drawImage(bg, 0, 0)
    ctx.save()
    ctx.translate(pos.x, pos.y)
    ctx.rotate((rot * Math.PI) / 180)
    ctx.save()
    ctx.scale(1, 0.08)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, pw * 0.45)
    g.addColorStop(0, `rgba(0,0,0,${(0.55 * sh) / 100})`); g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, pw * 0.45, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
    ctx.filter = `brightness(${bright}%)`
    ctx.shadowColor = `rgba(0,0,0,${sh / 300})`; ctx.shadowBlur = pw * 0.03; ctx.shadowOffsetY = pw * 0.015
    if (flip) ctx.scale(-1, 1)
    ctx.drawImage(fg, -pw / 2, -ph, pw, ph)
    ctx.restore()
    return c
  }

  async function save() {
    if (!room || !prod) return
    const c = await render(Math.min(1, 900 / Math.max(room.w, room.h)))
    addHistory({ slug: product.slug, name: product.name, image: c.toDataURL('image/jpeg', 0.82), mode: 'scale' })
    setSaved(true); setTimeout(() => setSaved(false), 2600)
  }

  async function download() {
    if (!room || !prod) return
    const c = await render(1)
    c.toBlob((b) => {
      if (!b) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(b); a.download = `morada-${product.slug}.png`; a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }, 'image/png')
    save()
  }

  const stepIdx = step === 'upload' ? 0 : step === 'calibrate' ? 1 : 2

  return (
    <div className="space-y-8">
      <StepBar steps={['Foto', 'Escala', 'Colocar']} current={stepIdx} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)] lg:gap-12">
        {/* Izquierda: foto y escena */}
        <div>
          {step === 'upload' || !room ? (
            <Dropzone onFile={pick} />
          ) : (
            <div ref={stage} className="relative touch-none select-none overflow-hidden bg-linen ring-1 ring-ink/10" style={{ height: room.h * k }}>
              <img src={room.url} alt="Tu espacio" className="absolute inset-0 h-full w-full" draggable={false} />

              {step === 'calibrate' && (
                <>
                  <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                    <line x1={line.a.x * k} y1={line.a.y * k} x2={line.b.x * k} y2={line.b.y * k} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
                    <line x1={line.a.x * k} y1={line.a.y * k} x2={line.b.x * k} y2={line.b.y * k} stroke="#4D5532" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="7 5" />
                  </svg>
                  <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-9 rounded-full bg-olive px-3 py-1 text-xs tabular-nums text-ivory"
                    style={{ left: ((line.a.x + line.b.x) / 2) * k, top: ((line.a.y + line.b.y) / 2) * k }}>{lineCm || '?'} cm</span>
                  {(['a', 'b'] as const).map((w) => (
                    <div key={w} onPointerDown={handle(w)} role="img" aria-label={`Extremo ${w === 'a' ? 'inicial' : 'final'} de la medida`}
                      className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-[3px] border-olive bg-ivory shadow-lg active:cursor-grabbing"
                      style={{ left: line[w].x * k, top: line[w].y * k }} />
                  ))}
                </>
              )}

              {step === 'place' && prod && !showOrig && (
                <div onPointerDown={(e) => { const base = pos; startDrag(e, k, (dx, dy) => setPos({ x: base.x + dx, y: base.y + dy })) }}
                  className="absolute cursor-grab touch-none active:cursor-grabbing"
                  style={{ left: pos.x * k - (pw * k) / 2, top: pos.y * k - ph * k, width: pw * k, height: ph * k, transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%' }}>
                  <div className="pointer-events-none absolute"
                    style={{ left: '5%', width: '90%', height: pw * k * 0.072, bottom: -(pw * k * 0.036), background: `radial-gradient(ellipse at center, rgba(0,0,0,${(0.55 * sh) / 100}) 0%, rgba(0,0,0,0) 70%)` }} />
                  <img src={prod.url} alt={product.name} draggable={false} className="relative h-full w-full"
                    style={{ transform: flip ? 'scaleX(-1)' : undefined, filter: `brightness(${bright}%) drop-shadow(0 ${pw * k * 0.015}px ${pw * k * 0.03}px rgba(0,0,0,${sh / 300}))` }} />
                  {cotas && (
                    <div className="pointer-events-none absolute left-0 right-0" style={{ top: '100%', marginTop: 14 }}>
                      <div className="relative h-px bg-ink">
                        <span className="absolute -top-1.5 left-0 h-3 w-px bg-ink" /><span className="absolute -top-1.5 right-0 h-3 w-px bg-ink" />
                      </div>
                      <span className="absolute left-1/2 top-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-ivory/90 px-2 py-0.5 text-xs tabular-nums">{product.width_cm} cm</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {step === 'place' && <p className="mt-3 text-sm text-ink-mute">Arrastra el mueble para moverlo. Apoya las patas en el suelo, a la misma distancia de la cámara que tu referencia.</p>}
          {error && <p role="alert" className="mt-3 border border-clay/40 bg-clay/10 p-3 text-sm">{error}</p>}
        </div>

        {/* Derecha: panel del paso */}
        <div className="space-y-6">
          <AnimatePresence mode="wait" initial={false}>
            {step === 'upload' && (
              <motion.div key="u" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div>
                  <h3 className="text-3xl leading-tight">Sube una foto de tu espacio</h3>
                  <p className="mt-2 text-ink-soft">Se procesa en tu navegador: la foto no sale de tu equipo.</p>
                </div>
                <PieceCard p={product} />
                <div>
                  <p className="mb-3 text-sm font-medium">Qué foto funciona mejor</p>
                  <PhotoTips />
                </div>
              </motion.div>
            )}

            {step === 'calibrate' && (
              <motion.div key="c" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
                <div>
                  <h3 className="text-3xl leading-tight">Marca una medida que conozcas</h3>
                  <p className="mt-2 text-ink-soft">Arrastra los dos puntos sobre algo cuya medida sepas (una puerta, un hueco) y escribe cuánto mide. Con eso calculamos la escala de tu foto.</p>
                </div>
                <label className="block text-sm">Esa línea mide (cm)
                  <input inputMode="decimal" className={`${fieldCls} mt-1.5`} value={lineCm} onChange={(e) => setLineCm(e.target.value.replace(/[^\d.,]/g, ''))} />
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map(([l, v]) => (
                    <button key={l} onClick={() => setLineCm(v)} className="rounded-full border border-ink/20 px-3.5 py-1.5 text-sm transition hover:border-ink">{l}</button>
                  ))}
                </div>
                <p className="bg-linen p-4 text-sm leading-relaxed text-ink-soft">
                  Usa una referencia a la <b className="font-medium text-ink">misma distancia de la cámara</b> que el mueble. Si puedes, mídela: las puertas varían entre 70 y 90 cm de ancho.
                </p>
                {ppc > 0 && prod && (
                  <p className="text-sm text-ink-soft">
                    Con esta escala, <b className="font-medium text-ink">{product.name}</b> ocupará el <b className="font-medium text-ink tabular-nums">{pctWidth} %</b> del ancho de tu foto.
                    {pctWidth > 100 && <span className="text-clay"> Es más ancho que la foto: revisa la medida.</span>}
                  </p>
                )}
                {prodErr && <p role="alert" className="border border-clay/40 bg-clay/10 p-3 text-sm">{prodErr}</p>}
                <div className="flex flex-col gap-3">
                  <Button disabled={!prod || ppc <= 0} onClick={() => setStep('place')} className="w-full" iconRight={<IconCheck width={18} height={18} />}>
                    {prod ? 'Colocar el mueble' : prodErr ? 'Sin foto del producto' : 'Preparando el mueble…'}
                  </Button>
                  <button onClick={() => setStep('upload')} className="text-sm text-ink-mute underline-offset-4 hover:text-ink hover:underline">Cambiar foto</button>
                </div>
              </motion.div>
            )}

            {step === 'place' && (
              <motion.div key="p" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div>
                  <h3 className="text-3xl leading-tight">{product.name}</h3>
                  <p className="mt-1 text-sm tabular-nums text-ink-mute">{dims(product)} · a escala 1:1 con tu referencia</p>
                </div>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-medium">¿Cabe? Indica el hueco libre <span className="font-normal text-ink-mute">(opcional)</span></legend>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-ink-mute">Ancho libre (cm)
                      <input inputMode="decimal" className={`${fieldCls} mt-1`} placeholder={String(product.width_cm)} value={freeW} onChange={(e) => setFreeW(e.target.value.replace(/[^\d.,]/g, ''))} /></label>
                    <label className="text-xs text-ink-mute">Alto libre (cm)
                      <input inputMode="decimal" className={`${fieldCls} mt-1`} placeholder={String(product.height_cm)} value={freeH} onChange={(e) => setFreeH(e.target.value.replace(/[^\d.,]/g, ''))} /></label>
                  </div>
                  <p className="text-xs text-ink-mute">Distancia libre entre paredes u objetos, y hasta el techo.</p>
                  <FitBanner fit={fit} />
                </fieldset>

                <div className="space-y-4 border-t border-ink/10 pt-5">
                  <Slider label="Ajuste por perspectiva" value={adj} min={70} max={130} set={setAdj} unit=" %" hint="100 % es la escala real de tu referencia." />
                  <Slider label="Giro" value={rot} min={-8} max={8} set={setRot} unit="°" />
                  <Slider label="Sombra" value={sh} min={0} max={100} set={setSh} unit=" %" />
                  <Slider label="Brillo" value={bright} min={70} max={130} set={setBright} unit=" %" />
                  {prod?.auto && <Slider label="Quitar fondo (sensibilidad)" value={tol} min={10} max={120} set={setTol} />}
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={flip} onChange={(e) => setFlip(e.target.checked)} className="h-4 w-4 accent-olive" />Voltear</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={cotas} onChange={(e) => setCotas(e.target.checked)} className="h-4 w-4 accent-olive" />Mostrar cotas</label>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button onClick={download} className="w-full" icon={<IconDownload width={18} height={18} />}>Descargar imagen</Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" size="sm" onClick={save} icon={saved ? <IconCheck width={16} height={16} /> : <IconClock width={16} height={16} />}>{saved ? 'Guardado' : 'Guardar en historial'}</Button>
                    <Button variant="outline" size="sm" aria-pressed={showOrig} onClick={() => setShowOrig((v) => !v)} icon={<IconSpark width={16} height={16} />}>{showOrig ? 'Ver con mueble' : 'Ver original'}</Button>
                  </div>
                  <div className="flex justify-between text-sm text-ink-mute">
                    <button onClick={() => setStep('calibrate')} className="underline-offset-4 hover:text-ink hover:underline">Recalibrar escala</button>
                    <button onClick={() => setStep('upload')} className="underline-offset-4 hover:text-ink hover:underline">Cambiar foto</button>
                  </div>
                </div>
                <Disclaimer>Composición a la escala de la referencia que marcaste. No corrige la perspectiva ni la iluminación de tu foto: es una guía visual, no una garantía de medidas.</Disclaimer>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
