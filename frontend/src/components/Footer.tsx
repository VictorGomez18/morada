import { useStore } from '../store'
import { Logo } from './Navbar'
import { btn, IconArrow, Reveal } from './ui'

export default function Footer() {
  const { setPanel, favs, compare, history } = useStore()
  const link = 'text-ivory/70 transition hover:text-ivory'
  return (
    <footer className="bg-ink text-ivory">
      <div className="mx-auto max-w-page px-5 pb-10 pt-24 md:px-8 md:pt-32">
        <Reveal>
          <div className="grid gap-10 border-b border-ivory/15 pb-20 lg:grid-cols-12 lg:items-end">
            <h2 className="text-[clamp(2.8rem,6.4vw,5.6rem)] leading-[.95] tracking-[-0.025em] lg:col-span-8">Empieza por el mueble que más te guste.</h2>
            <div className="flex flex-wrap gap-4 lg:col-span-4 lg:justify-end">
              <a href="#catalogo" className={btn('light', 'lg')}>Explorar el catálogo<IconArrow width={20} height={20} /></a>
            </div>
          </div>
        </Reveal>
        <div className="grid gap-12 py-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-6 max-w-sm leading-relaxed text-ivory/65">Mobiliario de diseño con medidas reales. Ves cómo queda en tu espacio y compruebas si cabe, antes de comprarlo.</p>
          </div>
          <nav aria-label="Secciones" className="md:col-span-3 md:col-start-7">
            <p className="mb-4 text-sm text-ivory/45">Explorar</p>
            <ul className="space-y-3">
              <li><a className={link} href="#catalogo">Catálogo</a></li><li><a className={link} href="#ambientes">Ambientes</a></li><li><a className={link} href="#visualizar">Visualizar en tu espacio</a></li>
            </ul>
          </nav>
          <nav aria-label="Tu selección" className="md:col-span-3">
            <p className="mb-4 text-sm text-ivory/45">Tu selección</p>
            <ul className="space-y-3">
              <li><button className={link} onClick={() => setPanel('favorites')}>Favoritos ({favs.length})</button></li>
              <li><button className={link} onClick={() => setPanel('compare')}>Comparar ({compare.length})</button></li>
              <li><button className={link} onClick={() => setPanel('history')}>Mis visualizaciones ({history.length})</button></li>
            </ul>
          </nav>
        </div>
        <div className="flex flex-col gap-3 border-t border-ivory/15 pt-8 text-sm text-ivory/50 md:flex-row md:justify-between">
          <p>Morada · Demostración. Catálogo y precios de ejemplo.</p>
          <p className="max-w-xl md:text-right">Las visualizaciones son ilustrativas y no sustituyen a medir el espacio y el mueble. Favoritos, comparación e historial se guardan solo en este navegador.</p>
        </div>
      </div>
    </footer>
  )
}
