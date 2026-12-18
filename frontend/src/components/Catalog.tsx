import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { COLLECTIONS } from '../collections'
import { eur, TINTS } from '../lib'
import { useStore } from '../store'
import { Drawer, PanelHeader } from './Dialog'
import ProductTile from './ProductTile'
import { Button, IconClose, IconHeart, IconSearch, IconSliders, Reveal, SectionTitle } from './ui'
import { fieldCls } from './visualize/ui'

type Sort = 'destacados' | 'precio-asc' | 'precio-desc' | 'ancho-asc'
const SORTS: [Sort, string][] = [['destacados', 'Destacados'], ['precio-asc', 'Precio: de menor a mayor'], ['precio-desc', 'Precio: de mayor a menor'], ['ancho-asc', 'Más compactos primero']]

type F = {
  q: string; setQ: (v: string) => void; cat: string; setCat: (v: string) => void; cats: [string, number][]; total: number
  cap: number; setCap: (v: number) => void; min: number; max: number
  sort: Sort; setSort: (v: Sort) => void; onlyFavs: boolean; setOnlyFavs: (v: boolean) => void; favCount: number
  collection: string | null; setCollection: (v: string | null) => void; reset: () => void; active: number
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h3 className="mb-3 border-b border-ink/10 pb-2 font-sans text-sm text-ink-mute">{title}</h3>{children}</div>
}

function Filters(f: F) {
  const opt = (on: boolean) => `flex w-full items-center justify-between py-1.5 text-left text-[15px] transition ${on ? 'font-medium text-olive' : 'text-ink-soft hover:text-ink'}`
  return (
    <div className="space-y-9">
      <label className="relative block">
        <span className="sr-only">Buscar en el catálogo</span>
        <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" width={18} height={18} />
        <input value={f.q} onChange={(e) => f.setQ(e.target.value)} placeholder="Buscar piezas" className={`${fieldCls} pl-11`} />
      </label>
      <Group title="Categoría">
        <ul>
          {[['Todo', f.total] as [string, number], ...f.cats].map(([c, n]) => (
            <li key={c}><button onClick={() => f.setCat(c)} aria-pressed={f.cat === c} className={opt(f.cat === c)}><span>{c}</span><span className="text-sm tabular-nums text-ink-mute">{n}</span></button></li>
          ))}
        </ul>
      </Group>
      <Group title="Ambiente">
        <ul>
          {COLLECTIONS.map((c) => (
            <li key={c.id}><button onClick={() => f.setCollection(f.collection === c.id ? null : c.id)} aria-pressed={f.collection === c.id} className={opt(f.collection === c.id)}><span>{c.title}</span></button></li>
          ))}
        </ul>
      </Group>
      <Group title="Precio máximo">
        <input type="range" min={f.min} max={f.max} step={10} value={f.cap} onChange={(e) => f.setCap(+e.target.value)} aria-label="Precio máximo" className="w-full" />
        <p className="mt-1 flex justify-between text-sm tabular-nums text-ink-mute"><span>{eur(f.min)}</span><span className="text-ink">Hasta {eur(f.cap)}</span></p>
      </Group>
      <Group title="Ordenar por">
        <select value={f.sort} onChange={(e) => f.setSort(e.target.value as Sort)} aria-label="Ordenar" className={fieldCls}>
          {SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </Group>
      <label className="flex cursor-pointer items-center gap-3 text-[15px]">
        <input type="checkbox" checked={f.onlyFavs} onChange={(e) => f.setOnlyFavs(e.target.checked)} className="h-4 w-4 accent-olive" />
        <span className="flex items-center gap-2"><IconHeart width={16} height={16} />Solo favoritos <span className="text-ink-mute tabular-nums">({f.favCount})</span></span>
      </label>
      {f.active > 0 && <button onClick={f.reset} className="text-sm text-ink-mute underline underline-offset-4 hover:text-ink">Quitar todos los filtros</button>}
    </div>
  )
}

export default function Catalog() {
  const { products, status, reload, favs, collection, setCollection } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Todo')
  const [capState, setCap] = useState<number | null>(null)
  const [sort, setSort] = useState<Sort>('destacados')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [mobile, setMobile] = useState(false)

  const { min, max } = useMemo(() => {
    const ps = products.map((p) => p.price)
    return ps.length ? { min: Math.floor(Math.min(...ps) / 50) * 50, max: Math.ceil(Math.max(...ps) / 50) * 50 } : { min: 0, max: 0 }
  }, [products])
  const cap = capState ?? max
  const cats = useMemo(() => { const m = new Map<string, number>(); products.forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1)); return [...m] }, [products])
  const col = COLLECTIONS.find((c) => c.id === collection)

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    const l = products.filter((p) =>
      (cat === 'Todo' || p.category === cat) && (!col || col.slugs.includes(p.slug)) && p.price <= cap &&
      (!onlyFavs || favs.includes(p.slug)) && (!t || `${p.name} ${p.material} ${p.color} ${p.category}`.toLowerCase().includes(t)))
    if (sort === 'precio-asc') return [...l].sort((a, b) => a.price - b.price)
    if (sort === 'precio-desc') return [...l].sort((a, b) => b.price - a.price)
    if (sort === 'ancho-asc') return [...l].sort((a, b) => a.width_cm - b.width_cm)
    return [...l].sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
  }, [products, cat, col, cap, onlyFavs, favs, q, sort])

  const active = (cat !== 'Todo' ? 1 : 0) + (col ? 1 : 0) + (cap < max ? 1 : 0) + (onlyFavs ? 1 : 0) + (q.trim() ? 1 : 0)
  const reset = () => { setQ(''); setCat('Todo'); setCap(null); setSort('destacados'); setOnlyFavs(false); setCollection(null) }
  const f: F = { q, setQ, cat, setCat, cats, total: products.length, cap, setCap, min, max, sort, setSort, onlyFavs, setOnlyFavs, favCount: favs.length, collection, setCollection, reset, active }

  return (
    <section id="catalogo" className="bg-ivory py-24 md:py-32">
      <div className="mx-auto max-w-page px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal><SectionTitle kicker="Catálogo" title="Todas las piezas" /></Reveal>
          {status === 'ok' && <p className="text-ink-mute" aria-live="polite"><span className="font-display text-4xl text-ink tabular-nums">{list.length}</span> {list.length === 1 ? 'pieza' : 'piezas'}{active > 0 && ` de ${products.length}`}</p>}
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[250px_1fr] lg:gap-16">
          <aside className="hidden lg:block"><div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2"><Filters {...f} /></div></aside>

          <div>
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <label className="relative min-w-0 flex-1"><span className="sr-only">Buscar</span>
                <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" width={18} height={18} />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" className={`${fieldCls} pl-11`} /></label>
              <Button variant="outline" onClick={() => setMobile(true)} icon={<IconSliders width={18} height={18} />} className="relative !px-4">Filtros{active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-olive px-1 text-[11px] text-ivory">{active}</span>}</Button>
            </div>

            {(col || cat !== 'Todo' || onlyFavs) && (
              <div className="mb-8 flex flex-wrap gap-2">
                {col && <Chip onClick={() => setCollection(null)}>Ambiente: {col.title}</Chip>}
                {cat !== 'Todo' && <Chip onClick={() => setCat('Todo')}>{cat}</Chip>}
                {onlyFavs && <Chip onClick={() => setOnlyFavs(false)}>Favoritos</Chip>}
              </div>
            )}

            {status === 'loading' && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6">
                {Array.from({ length: 6 }).map((_, i) => <div key={i}><div className="aspect-[4/5] animate-pulse bg-linen" /><div className="mt-4 h-5 w-2/3 animate-pulse bg-linen" /><div className="mt-2 h-4 w-1/3 animate-pulse bg-linen" /></div>)}
              </div>
            )}
            {status === 'error' && (
              <div className="py-24 text-center" role="alert">
                <p className="font-display text-4xl">No pudimos cargar el catálogo</p>
                <p className="mx-auto mt-3 max-w-sm text-ink-soft">Comprueba tu conexión o que el servidor esté en marcha en el puerto 8080.</p>
                <Button className="mt-6" onClick={reload}>Reintentar</Button>
              </div>
            )}
            {status === 'ok' && (
              <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6">
                <AnimatePresence mode="popLayout">
                  {list.map((p, i) => (
                    <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                      <ProductTile p={p} tint={TINTS[i % TINTS.length]} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
            {status === 'ok' && list.length === 0 && (
              <div className="py-24 text-center">
                <svg viewBox="0 0 120 90" className="mx-auto mb-6 h-24 w-32 text-ink/30" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><rect x="14" y="10" width="92" height="62" rx="2" /><path d="M14 72h92M30 72V58h60v14M40 58V46h40v12" strokeDasharray="3 4" /></svg>
                <p className="font-display text-4xl">Nada coincide con esos filtros</p>
                <p className="mt-3 text-ink-soft">{onlyFavs && !favs.length ? 'Aún no has guardado ninguna pieza en favoritos.' : 'Prueba con otra categoría o sube el precio máximo.'}</p>
                <Button variant="outline" className="mt-6" onClick={reset}>Quitar filtros</Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobile && (
          <Drawer label="Filtros" onClose={() => setMobile(false)}>
            <PanelHeader title="Filtros" sub={`${list.length} ${list.length === 1 ? 'pieza' : 'piezas'}`} onClose={() => setMobile(false)} />
            <div className="flex-1 overflow-y-auto px-6 py-6"><Filters {...f} /></div>
            <div className="border-t border-ink/10 p-4"><Button className="w-full" onClick={() => setMobile(false)}>Ver {list.length} {list.length === 1 ? 'pieza' : 'piezas'}</Button></div>
          </Drawer>
        )}
      </AnimatePresence>
    </section>
  )
}

function Chip({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button onClick={onClick} className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-3.5 py-1.5 text-sm transition hover:border-ink" aria-label={`Quitar filtro: ${typeof children === 'string' ? children : ''}`}>{children}<IconClose width={14} height={14} /></button>
}
