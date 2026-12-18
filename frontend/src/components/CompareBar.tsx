import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../store'
import Stage from './Stage'
import { Button } from './ui'

export default function CompareBar() {
  const { compare, products, setPanel, panel, openSlug, clearCompare } = useStore()
  const show = compare.length > 0 && !panel && !openSlug
  const items = compare.map((s) => products.find((p) => p.slug === s)).filter((p) => !!p)
  return (
    <AnimatePresence>
      {show && (
        <motion.div role="region" aria-label="Piezas en comparación" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
          initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 320 }}>
          <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2 pl-3 pr-2 text-ivory shadow-2xl">
            <div className="flex -space-x-2">
              {items.map((p) => p && <span key={p.slug} className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-ink bg-linen"><Stage p={p} floor={false} fit={92} maxH={78} bottom={10} /></span>)}
            </div>
            <span className="hidden text-sm sm:block">{compare.length} de 3 para comparar</span>
            <button onClick={clearCompare} className="px-2 text-sm text-ivory/60 hover:text-ivory">Vaciar</button>
            <Button variant="light" size="sm" onClick={() => setPanel('compare')}>Comparar{compare.length < 2 ? '' : ` (${compare.length})`}</Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
