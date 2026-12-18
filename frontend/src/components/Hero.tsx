import { motion } from 'framer-motion'
import { dims, eur } from '../lib'
import { useStore } from '../store'
import { IconArrow } from './ui'
import { btn } from './ui'

const ease = [0.22, 1, 0.36, 1] as const
const LINES = ['Tu próximo mueble.', 'En tu espacio.', 'Antes de comprarlo.']

export default function Hero() {
  const { products, openProduct } = useStore()
  const sofa = products.find((p) => p.slug === 'sofa-lauren')
  const min = products.length ? Math.min(...products.map((p) => p.price)) : 0
  const cats = new Set(products.map((p) => p.category)).size
  const facts: [string, string][] = products.length
    ? [[String(products.length), 'piezas de diseño'], [String(cats), 'categorías'], [eur(min), 'precio de entrada']]
    : []
  return (
    <section id="inicio" className="relative overflow-hidden pt-[68px]">
      <div className="mx-auto grid max-w-page items-center gap-12 px-5 pb-20 pt-10 md:px-8 lg:grid-cols-12 lg:gap-8 lg:pb-28 lg:pt-14">
        <div className="lg:col-span-7">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.1 }}
            className="mb-8 flex items-center gap-3 text-sm text-ink-mute"><span className="h-px w-10 bg-ink/30" />Mobiliario de diseño · medidas reales</motion.p>
          <h1 className="text-[clamp(3.3rem,7.4vw,6.6rem)] leading-[.94] tracking-[-0.025em]">
            {LINES.map((l, i) => (
              <span key={l} className="-mb-[0.06em] block overflow-hidden pb-[0.1em]">
                <motion.span className={`block ${i === 2 ? 'text-olive' : ''}`} initial={{ y: '108%' }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.2 + i * 0.13, ease }}>{l}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.75, ease }}
            className="mt-9 max-w-[34rem] text-[1.15rem] leading-relaxed text-ink-soft">
            Explora piezas con sus dimensiones exactas, súbenos una foto de tu salón, tu dormitorio o tu oficina y mira cómo encaja. Si no cabe, te lo decimos antes de que lo compres.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.9, ease }} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href="#catalogo" className={btn('primary', 'lg')}>Explorar el catálogo<IconArrow width={20} height={20} /></a>
            <a href="#visualizar" className="group inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[15px] transition hover:border-ink">Ver cómo funciona la visualización<IconArrow width={16} height={16} className="transition group-hover:translate-x-1" /></a>
          </motion.div>
          {facts.length > 0 && (
            <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.2 }} className="mt-14 flex flex-wrap gap-x-10 gap-y-6 border-t border-ink/10 pt-7">
              {facts.map(([n, t]) => (
                <div key={t}><dt className="sr-only">{t}</dt><dd><span className="block font-display text-4xl leading-none tabular-nums">{n}</span><span className="mt-1.5 block text-sm text-ink-mute">{t}</span></dd></div>
              ))}
            </motion.dl>
          )}
        </div>

        <div className="lg:col-span-5">
          <motion.div className="relative mx-auto w-full max-w-[540px] lg:ml-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
            <div className="relative aspect-[720/832] overflow-hidden rounded-t-[999px] bg-linen">
              <motion.img src="/ambientes/sala-hero.jpg" alt="Un salón con sofá, mesa de centro y lámpara de pie colocados a escala sobre una foto de habitación"
                className="h-full w-full object-cover" initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease }} />
              {/* cota del ancho del sofá, medida real */}
              <div className="pointer-events-none absolute" style={{ left: '5.8%', width: '77.9%', top: '55.4%' }} aria-hidden>
                <motion.span className="absolute inset-x-0 top-0 h-px origin-left bg-ink" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.3, delay: 1.3, ease }} />
                <motion.span className="absolute -top-2 left-0 h-4 w-px bg-ink" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} />
                <motion.span className="absolute -top-2 right-0 h-4 w-px bg-ink" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }} />
                <motion.span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ivory px-3 py-1 text-xs tabular-nums" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2, duration: 0.5 }}>{sofa?.width_cm ?? 228} cm</motion.span>
              </div>
            </div>
            <div className="mt-4 flex items-start justify-between gap-4 text-sm">
              <p className="text-ink-mute">Composición a escala con el compositor de Morada.</p>
              {sofa && (
                <button onClick={() => openProduct(sofa.slug)} className="group shrink-0 text-right">
                  <span className="block font-display text-xl leading-tight group-hover:underline">{sofa.name}</span>
                  <span className="tabular-nums text-ink-mute">{dims(sofa)}</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
