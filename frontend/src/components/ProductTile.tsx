import { motion } from 'framer-motion'
import type { Product } from '../types'
import { dims, eur } from '../lib'
import { useStore } from '../store'
import Stage from './Stage'
import { IconCheck, IconCompare, IconHeart } from './ui'

export default function ProductTile({ p, aspect = '4/5', tint = 'bg-linen', large = false }:
  { p: Product; aspect?: string; tint?: string; large?: boolean }) {
  const { openProduct, isFav, toggleFav, compare, toggleCompare, compareFull } = useStore()
  const fav = isFav(p.slug)
  const inCmp = compare.includes(p.slug)
  const blocked = compareFull && !inCmp
  return (
    <article className="group relative">
      <div className={`relative overflow-hidden ${tint}`} style={{ aspectRatio: aspect }}>
        <motion.div className="absolute inset-0" whileHover={{ scale: 1.035 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
          <Stage p={p} cota />
        </motion.div>
        <button onClick={() => openProduct(p.slug)} aria-label={`Ver ${p.name}`} className="absolute inset-0 z-10 cursor-pointer" />
        <button onClick={() => toggleFav(p.slug)} aria-pressed={fav} aria-label={fav ? `Quitar ${p.name} de favoritos` : `Guardar ${p.name} en favoritos`}
          className={`absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full backdrop-blur transition duration-300 ${fav ? 'bg-olive text-ivory' : 'bg-ivory/80 text-ink hover:bg-ivory'}`}>
          <IconHeart filled={fav} width={19} height={19} />
        </button>
        <button onClick={() => toggleCompare(p.slug)} aria-pressed={inCmp} disabled={blocked}
          aria-label={inCmp ? `Quitar ${p.name} de la comparación` : blocked ? 'Máximo 3 piezas para comparar' : `Comparar ${p.name}`}
          title={blocked ? 'Máximo 3 piezas para comparar' : undefined}
          className={`absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs backdrop-blur transition duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${inCmp ? 'bg-olive text-ivory opacity-100' : 'bg-ivory/85 text-ink opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100'}`}>
          {inCmp ? <IconCheck width={13} height={13} /> : <IconCompare width={13} height={13} />}{inCmp ? 'En comparación' : 'Comparar'}
        </button>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-ink-mute">{p.category}</p>
          <h3 className={`leading-[1.05] ${large ? 'text-[2.2rem]' : 'text-[1.7rem]'}`}>{p.name}</h3>
        </div>
        <p className={`shrink-0 tabular-nums ${large ? 'pt-1.5 text-xl' : 'pt-1 text-lg'}`}>{eur(p.price)}</p>
      </div>
      <p className="mt-1.5 text-sm tabular-nums text-ink-mute">{dims(p)}</p>
    </article>
  )
}
