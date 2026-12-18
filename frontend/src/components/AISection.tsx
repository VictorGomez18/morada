import { fitCheck } from '../lib'
import { useStore } from '../store'
import CompareSlider from './CompareSlider'
import { btn, IconArrow, IconClock, IconSpark, Reveal, SectionTitle } from './ui'
import { FitBanner } from './visualize/ui'

const Cota = ({ left, width, top, label, at = 50 }: { left: number; width: number; top: number; label: string; at?: number }) => (
  <div className="pointer-events-none absolute" style={{ left: `${left}%`, width: `${width}%`, top: `${top}%` }} aria-hidden>
    <span className="absolute inset-x-0 top-0 h-px bg-ink" />
    <span className="absolute -top-2 left-0 h-4 w-px bg-ink" /><span className="absolute -top-2 right-0 h-4 w-px bg-ink" />
    <span className="absolute top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ivory px-2.5 py-1 text-[11px] tabular-nums text-ink sm:text-xs" style={{ left: `${at}%` }}>{label}</span>
  </div>
)

const STEPS = [
  ['Sube una foto', 'De frente a la pared y con el suelo a la vista.'],
  ['Marca una medida', 'Una puerta o un hueco que conozcas: así sabemos la escala.'],
  ['Coloca y comprueba', 'Mueve la pieza, mira si cabe y descarga el resultado.'],
]

export default function AISection() {
  const { products, openProduct, history, setPanel, ai } = useStore()
  const sofa = products.find((p) => p.slug === 'sofa-lauren')
  const fit = sofa ? fitCheck(sofa, 256) : null
  return (
    <section id="visualizar" className="bg-olive-deep py-24 text-ivory md:py-32">
      <div className="mx-auto grid max-w-page items-center gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Reveal>
            <SectionTitle light kicker="Visualización en tu espacio" title="Pruébalo en tu pared antes de pedirlo.">
              Una fotografía de tu habitación y la pieza que te gusta. Morada la coloca con su tamaño real y te avisa si no cabe.
            </SectionTitle>
          </Reveal>
          <ol className="mt-10 space-y-6">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-5 border-t border-ivory/15 pt-5">
                <span className="w-6 shrink-0 font-display text-3xl leading-none text-olive-soft tabular-nums">{i + 1}</span>
                <div><p className="text-lg">{t}</p><p className="mt-1 text-ivory/65">{d}</p></div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            {sofa && <button onClick={() => openProduct(sofa.slug, 'visualize')} className={btn('light', 'lg')}><IconSpark width={20} height={20} />Probar con {sofa.name}</button>}
            <a href="#catalogo" className="group inline-flex items-center gap-2 text-[15px] text-ivory/80 hover:text-ivory">Elegir otra pieza<IconArrow width={16} height={16} className="transition group-hover:translate-x-1" /></a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ivory/60">
            {ai.available && <span className="inline-flex items-center gap-2"><IconSpark width={15} height={15} />Modo con IA (Gemini) disponible en cada pieza</span>}
            {history.length > 0 && <button onClick={() => setPanel('history')} className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-ivory"><IconClock width={15} height={15} />Mis visualizaciones ({history.length})</button>}
          </div>
        </div>

        <div className="lg:col-span-7">
          <Reveal variant="mask">
            <CompareSlider before="/ambientes/sala-vacia.jpg" after="/ambientes/sala-sofa.jpg" beforeAlt="Habitación vacía" afterAlt="La misma habitación con el Sofá Lauren colocado a escala" afterLabel="Con el sofá" intro>
              <Cota left={28.4} width={45} top={55.5} at={82} label={`${sofa?.width_cm ?? 228} cm`} />
              <Cota left={25.6} width={50.5} top={92} at={50} label="Hueco libre 256 cm" />
            </CompareSlider>
          </Reveal>
          <div className="mt-5 grid gap-4 text-ivory sm:grid-cols-[1fr_auto] sm:items-start">
            <div className="[&>div]:border-ivory/25 [&>div]:bg-ivory/10 [&_ul]:text-ivory/75">{fit && <FitBanner fit={{ ...fit, messages: fit.messages.slice(0, 1) }} />}</div>
            <p className="max-w-[16rem] text-xs leading-relaxed text-ivory/55">Foto de ejemplo con medidas estimadas. La visualización es ilustrativa: mide siempre tu espacio.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
