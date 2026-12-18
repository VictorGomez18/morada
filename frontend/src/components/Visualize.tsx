import { useState } from 'react'
import type { Product } from '../types'
import { useStore } from '../store'
import Compositor from './Compositor'
import Visualizer from './Visualizer'
import { IconArrow } from './ui'

/** Contenedor de la experiencia: compositor a escala siempre; IA de Gemini si el servidor la tiene configurada. */
export default function Visualize({ product, onBack }: { product: Product; onBack: () => void }) {
  const { ai } = useStore()
  const [mode, setMode] = useState<'scale' | 'ai'>(ai.preferred ? 'ai' : 'scale')
  const tabs = [['scale', 'A escala', 'Instantáneo, en tu navegador'], ['ai', 'Con IA', 'Gemini integra la pieza']] as const
  return (
    <div className="px-5 pb-12 pt-5 md:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-5 pr-12 md:pr-14">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-ink-soft transition hover:text-ink">
            <IconArrow className="rotate-180" width={18} height={18} />Volver a la ficha
          </button>
          <span className="hidden h-5 w-px bg-ink/15 sm:block" />
          <h2 className="hidden text-2xl sm:block">Visualizar {product.name}</h2>
        </div>
        {ai.available && (
          <div role="tablist" aria-label="Modo de visualización" className="flex border border-ink/20 p-0.5">
            {tabs.map(([id, t, d]) => (
              <button key={id} role="tab" aria-selected={mode === id} title={d} onClick={() => setMode(id)}
                className={`px-4 py-2 text-sm transition ${mode === id ? 'bg-ink text-ivory' : 'text-ink-soft hover:text-ink'}`}>{t}</button>
            ))}
          </div>
        )}
      </div>
      {mode === 'ai' ? <Visualizer key="ai" product={product} /> : <Compositor key="scale" product={product} />}
    </div>
  )
}
