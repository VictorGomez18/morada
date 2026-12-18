import { TINTS } from '../lib'
import { useStore } from '../store'
import ProductTile from './ProductTile'
import { IconArrow, Reveal, SectionTitle } from './ui'

const SLOTS = [
  { cls: 'md:col-span-7', aspect: '5/6' },
  { cls: 'md:col-span-5 md:mt-40', aspect: '4/5' },
  { cls: 'md:col-span-5 md:col-start-2', aspect: '1/1' },
  { cls: 'md:col-span-6 md:-mt-20', aspect: '4/5' },
]

export default function Featured() {
  const { products, status } = useStore()
  if (status !== 'ok' || !products.length) return null
  const picks = [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].slice(0, 4)
  return (
    <section className="bg-ivory pb-28 pt-6 md:pb-36">
      <div className="mx-auto max-w-page px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal><SectionTitle kicker="Selección" title="Piezas para empezar" /></Reveal>
          <a href="#catalogo" className="group inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[15px] hover:border-ink">Ver todo el catálogo<IconArrow width={16} height={16} className="transition group-hover:translate-x-1" /></a>
        </div>
        <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-12">
          {picks.map((p, i) => (
            <Reveal key={p.slug} variant="mask" className={SLOTS[i].cls}>
              <ProductTile p={p} large aspect={SLOTS[i].aspect} tint={TINTS[i % TINTS.length]} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
