import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Product } from '../types'
import { collectionsOf, COLLECTIONS, piecesOf } from '../collections'
import { eur } from '../lib'
import { useStore } from '../store'
import { Modal } from './Dialog'
import MeasureDiagram from './MeasureDiagram'
import Stage from './Stage'
import Visualize from './Visualize'
import { Button, IconCheck, IconClose, IconCompare, IconHeart, IconSpark } from './ui'

const VIEWS = [['studio', 'Estudio'], ['photo', 'Fotografía'], ['dims', 'Medidas']] as const

export default function ProductSheet({ p }: { p: Product }) {
  const { openMode, closeProduct, openProduct, isFav, toggleFav, compare, toggleCompare, compareFull, products } = useStore()
  const [mode, setMode] = useState(openMode)
  const [view, setView] = useState<(typeof VIEWS)[number][0]>('studio')
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => { setMode(openMode); setView('studio'); scroller.current?.scrollTo(0, 0) }, [p.slug, openMode])
  const fav = isFav(p.slug)
  const inCmp = compare.includes(p.slug)
  const related = Array.from(new Map(
    collectionsOf(p.slug).flatMap((c) => piecesOf(c, products)).filter((x) => x.slug !== p.slug).map((x) => [x.slug, x]),
  ).values()).slice(0, 4)
  const relatedFrom = collectionsOf(p.slug)[0] ?? COLLECTIONS[0]

  const dimsList = [['Ancho', p.width_cm], ['Fondo', p.depth_cm], ['Alto', p.height_cm]] as const

  return (
    <Modal label={p.name} onClose={closeProduct} className="h-[100dvh] md:h-[min(92vh,900px)] md:max-w-[1240px]">
      <button onClick={closeProduct} aria-label="Cerrar" className="absolute right-3 top-3 z-30 grid h-11 w-11 place-items-center rounded-full bg-ivory/90 backdrop-blur transition hover:bg-ink hover:text-ivory md:right-4 md:top-4"><IconClose /></button>
      <div ref={scroller} className="h-full overflow-y-auto overscroll-contain">
        <AnimatePresence mode="wait" initial={false}>
          {mode === 'visualize' ? (
            <motion.div key="v" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
              <Visualize product={p} onBack={() => setMode('detail')} />
            </motion.div>
          ) : (
            <motion.div key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="grid min-h-full md:grid-cols-[1.08fr_1fr]">
              {/* Galería */}
              <div className="relative flex flex-col bg-linen md:sticky md:top-0 md:h-[min(92vh,900px)]">
                <div className="relative aspect-[5/6] w-full flex-1 md:aspect-auto">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={view} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      {view === 'studio' && <Stage p={p} fit={80} maxH={70} bottom={17} />}
                      {view === 'photo' && <img src={p.image_url} alt={`Fotografía de ${p.name}`} className="h-full w-full object-contain mix-blend-multiply" />}
                      {view === 'dims' && <div className="absolute inset-0 p-6 md:p-10"><MeasureDiagram p={p} /></div>}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div role="tablist" aria-label="Vistas del producto" className="flex gap-1 p-4">
                  {VIEWS.map(([id, t]) => (
                    <button key={id} role="tab" aria-selected={view === id} onClick={() => setView(id)}
                      className={`rounded-full px-4 py-2 text-sm transition ${view === id ? 'bg-ink text-ivory' : 'text-ink-soft hover:bg-ink/5'}`}>{t}</button>
                  ))}
                </div>
              </div>

              {/* Información */}
              <div className="flex flex-col p-6 pt-8 md:p-12 md:pt-14">
                <p className="text-sm text-ink-mute">{p.category}</p>
                <h2 className="mt-2 text-[clamp(2.8rem,5vw,4.4rem)] leading-[.95] tracking-[-0.02em]">{p.name}</h2>
                <p className="mt-5 text-3xl tabular-nums">{eur(p.price)}</p>
                <p className="mt-6 max-w-md leading-relaxed text-ink-soft">{p.description}</p>

                <dl className="mt-9 grid grid-cols-3 border-y border-ink/10">
                  {dimsList.map(([k, v], i) => (
                    <div key={k} className={`py-5 ${i ? 'border-l border-ink/10 pl-5' : ''}`}>
                      <dt className="text-sm text-ink-mute">{k}</dt>
                      <dd className="mt-1 font-display text-[2.4rem] leading-none tabular-nums">{v}<span className="ml-1 font-sans text-sm text-ink-mute">cm</span></dd>
                    </div>
                  ))}
                </dl>
                <dl className="divide-y divide-ink/10 border-b border-ink/10 text-[15px]">
                  {[['Material', p.material], ['Color', p.color], ['Categoría', p.category]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="text-ink-mute">{k}</dt><dd className="text-right">{v}</dd></div>
                  ))}
                </dl>

                <div className="mt-8 space-y-3">
                  <Button size="lg" className="w-full" onClick={() => setMode('visualize')} icon={<IconSpark width={20} height={20} />}>Visualizar en mi espacio</Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" onClick={() => toggleFav(p.slug)} aria-pressed={fav} icon={<IconHeart filled={fav} width={18} height={18} />}>{fav ? 'Guardado' : 'Guardar'}</Button>
                    <Button variant="outline" onClick={() => toggleCompare(p.slug)} aria-pressed={inCmp} disabled={compareFull && !inCmp}
                      icon={inCmp ? <IconCheck width={18} height={18} /> : <IconCompare width={18} height={18} />}>{inCmp ? 'Comparando' : 'Comparar'}</Button>
                  </div>
                  {compareFull && !inCmp && <p className="text-xs text-ink-mute">Ya tienes 3 piezas en la comparación.</p>}
                </div>

                {related.length > 0 && (
                  <div className="mt-12">
                    <p className="mb-4 text-sm text-ink-mute">Del mismo ambiente · {relatedFrom.title}</p>
                    <ul className="grid grid-cols-4 gap-3">
                      {related.map((r, i) => (
                        <li key={r.slug}>
                          <button onClick={() => openProduct(r.slug)} className="group block w-full text-left" aria-label={`Ver ${r.name}`}>
                            <span className="relative block aspect-square overflow-hidden bg-linen"><Stage p={r} floor={false} fit={86} maxH={70} bottom={14} /></span>
                            <span className="mt-2 block truncate text-sm group-hover:underline">{r.name}</span>
                            <span className="sr-only">{i}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  )
}
