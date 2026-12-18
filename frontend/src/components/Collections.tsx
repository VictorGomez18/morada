import { COLLECTIONS, piecesOf, type Collection } from '../collections'
import { useStore } from '../store'
import { IconArrow, Reveal, SectionTitle } from './ui'

function Tile({ c, className }: { c: Collection; className: string }) {
  const { products, setCollection } = useStore()
  const items = piecesOf(c, products)
  if (!items.length) return null
  const gap = 20
  const total = items.reduce((a, p) => a + p.width_cm, 0) + gap * (items.length - 1)
  const maxH = Math.max(...items.map((p) => p.height_cm))
  const u = `min(${(86 / total).toFixed(4)}cqw, ${(56 / maxH).toFixed(4)}cqh)` // largo por cm, igual para todas las piezas
  const go = () => { setCollection(c.id); document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <button onClick={go} aria-label={`Ver el ambiente ${c.title}: ${items.length} piezas`}
      className={`group relative block aspect-[4/3] w-full overflow-hidden text-left [container-type:size] md:aspect-auto md:h-[470px] ${className}`}
      style={{ background: c.wall, ['--u' as string]: u }}>
      <div className="absolute inset-x-0 bottom-0 h-[24%] border-t border-ink/10" style={{ background: c.floor }} />
      <div className="absolute inset-x-0 flex items-end justify-center" style={{ bottom: '24%', gap: 'calc(var(--u) * 20)' }}>
        {items.map((p, i) => (
          <div key={`${p.slug}-${i}`} className="relative shrink-0 transition duration-700 ease-out group-hover:-translate-y-1"
            style={{ width: `calc(var(--u) * ${p.width_cm})`, aspectRatio: String(p.width_cm / p.height_cm) }}>
            <div className="absolute -inset-x-[3%] -bottom-[3%] h-[6%] rounded-[50%] bg-ink/30 blur-[5px]" />
            <img src={`/products/stage/${p.slug}.png`} alt="" className="relative h-full w-full object-contain" loading="lazy" draggable={false} />
          </div>
        ))}
      </div>
      <div className="absolute inset-x-6 bottom-0 flex h-[24%] items-center justify-between gap-4">
        <div>
          <h3 className="text-[2.2rem] leading-none">{c.title}</h3>
          <p className="mt-1.5 text-sm text-ink-soft">{items.length} piezas · {c.blurb}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ivory/80 transition duration-500 group-hover:bg-ink group-hover:text-ivory"><IconArrow width={18} height={18} /></span>
      </div>
      <div className="absolute right-4 top-4 text-[11px] text-ink-soft/80" aria-hidden>
        <span className="mb-1 block h-px bg-ink/40" style={{ width: 'calc(var(--u) * 100)' }} />1 m
      </div>
    </button>
  )
}

export default function Collections() {
  const { status, products } = useStore()
  if (status !== 'ok' || !products.length) return null
  return (
    <section id="ambientes" className="bg-linen py-24 md:py-32">
      <div className="mx-auto max-w-page px-5 md:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7"><SectionTitle kicker="Ambientes" title="Cuatro maneras de empezar." /></Reveal>
          <p className="max-w-md leading-relaxed text-ink-soft lg:col-span-5">Cada ambiente reúne piezas del catálogo a la misma escala, para que veas cómo conviven antes de elegir.</p>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-12">
          <Tile c={COLLECTIONS[0]} className="md:col-span-7" />
          <Tile c={COLLECTIONS[1]} className="md:col-span-5" />
          <Tile c={COLLECTIONS[2]} className="md:col-span-5" />
          <Tile c={COLLECTIONS[3]} className="md:col-span-7" />
        </div>
      </div>
    </section>
  )
}
