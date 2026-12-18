import { fitCheck } from '../lib'
import { useStore } from '../store'
import { Reveal, SectionTitle } from './ui'

export default function ValueProps() {
  const { products } = useStore()
  const sofa = products.find((p) => p.slug === 'sofa-lauren')
  const gap = 256
  const sw = sofa?.width_cm ?? 228
  const fit = fitCheck({ width_cm: sw, height_cm: sofa?.height_cm ?? 85 }, gap)
  const mats = Array.from(new Set(products.map((p) => p.material))).slice(0, 5)

  const rows = [
    { n: '01', t: 'Visualiza antes de comprar', d: 'Sube una foto de tu espacio y mira la pieza en su sitio, con su sombra y su escala. Compara el antes y el después.',
      motif: (
        <div className="relative aspect-[3/2] overflow-hidden bg-linen">
          <img src="/ambientes/sala-sofa.jpg" alt="Habitación con el sofá colocado" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
          <img src="/ambientes/sala-vacia.jpg" alt="Habitación vacía" className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: 'inset(0 50% 0 0)' }} loading="lazy" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-ivory" />
        </div>) },
    { n: '02', t: 'Descubre cómo encaja en tu espacio', d: 'Marca una medida que conozcas y la pieza aparece a escala real. Si no cabe, lo verás y te lo diremos con los centímetros que faltan.',
      motif: (
        <div className="space-y-3 text-xs tabular-nums text-ink-soft">
          <div><div className="h-2.5 border border-ink/50" /><p className="mt-1.5 flex justify-between"><span>Hueco libre (ejemplo)</span><span>{gap} cm</span></p></div>
          <div><div className="h-2.5 bg-olive" style={{ width: `${(sw / gap) * 100}%` }} /><p className="mt-1.5 flex justify-between" style={{ width: `${(sw / gap) * 100}%` }}><span>{sofa?.name ?? 'Sofá Lauren'}</span><span>{sw} cm</span></p></div>
          <p className="border-t border-ink/10 pt-3 text-sm text-ink">{fit.messages[0]}</p>
        </div>) },
    { n: '03', t: 'Explora dimensiones y materiales', d: 'Cada pieza detalla ancho, fondo y alto en centímetros, además de materiales y color. Y puedes comparar hasta tres a la misma escala.',
      motif: (
        <div className="flex flex-wrap gap-2">
          {mats.map((m) => <span key={m} className="border border-ink/20 px-3 py-1.5 text-sm">{m}</span>)}
        </div>) },
  ]
  return (
    <section className="border-y border-ink/10 bg-ivory py-24 md:py-32">
      <div className="mx-auto grid max-w-page gap-14 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal><SectionTitle kicker="Por qué Morada" title="Un mueble es una cuestión de centímetros.">
              Las fotos de catálogo no te dicen si cabe. Morada sí: cada pieza tiene sus medidas, y tu espacio, tu propia escala.
            </SectionTitle></Reveal>
          </div>
        </div>
        <div className="lg:col-span-7">
          {rows.map((r, i) => (
            <Reveal key={r.n} delay={i * 0.05}>
              <div className="grid gap-6 border-t border-ink/15 py-10 md:grid-cols-[1fr_minmax(220px,300px)] md:items-center md:gap-10">
                <div>
                  <span className="font-display text-3xl text-olive tabular-nums">{r.n}</span>
                  <h3 className="mt-3 text-[2rem] leading-[1.05]">{r.t}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-ink-soft">{r.d}</p>
                </div>
                <div>{r.motif}</div>
              </div>
            </Reveal>
          ))}
          <div className="border-t border-ink/15" />
        </div>
      </div>
    </section>
  )
}
