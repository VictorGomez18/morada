import type { Product } from '../types'
import { eur } from '../lib'
import { useStore } from '../store'
import { Modal, PanelHeader } from './Dialog'
import Stage from './Stage'
import { Button, IconClose } from './ui'

const ROWS: [string, (p: Product) => string | number, 'num' | 'txt', string?][] = [
  ['Precio', (p) => p.price, 'num', '€'], ['Ancho', (p) => p.width_cm, 'num', 'cm'], ['Fondo', (p) => p.depth_cm, 'num', 'cm'], ['Alto', (p) => p.height_cm, 'num', 'cm'],
  ['Material', (p) => p.material, 'txt'], ['Color', (p) => p.color, 'txt'], ['Categoría', (p) => p.category, 'txt'],
]

export default function ComparePanel() {
  const { products, compare, toggleCompare, clearCompare, setPanel, openProduct } = useStore()
  const items = compare.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => !!p)
  const close = () => setPanel(null)
  const maxW = Math.max(...items.map((p) => p.width_cm), 1)
  const totalCm = items.reduce((a, p) => a + p.width_cm, 0) + 30 * Math.max(items.length - 1, 0) + 40
  const k = 100 / totalCm // % del ancho de la escena por cm: todas las piezas a la misma escala
  const maxH = Math.max(...items.map((p) => p.height_cm), 1)

  return (
    <Modal label="Comparar piezas" onClose={close} className="h-[100dvh] md:h-auto md:max-h-[92vh] md:max-w-[1080px]">
      <div className="flex max-h-[inherit] flex-col">
        <PanelHeader title="Comparar" sub={items.length < 2 ? 'Añade al menos una pieza más desde el catálogo para compararlas.' : `${items.length} piezas, a la misma escala`} onClose={close} />
        <div className="overflow-y-auto">
          {items.length > 0 && (
            <div className="border-b border-ink/10 bg-linen p-4 md:p-8">
              <div className="relative mx-auto w-full [container-type:inline-size]" style={{ aspectRatio: `${Math.max(2.2, totalCm / (maxH * 1.25))}` }}>
                <div className="absolute inset-x-0 bottom-0 h-[10%] bg-ink/[0.05]" />
                <div className="absolute inset-x-0 bottom-[10%] flex items-end justify-center" style={{ gap: `${30 * k}%` }}>
                  {items.map((p) => (
                    <div key={p.slug} className="relative shrink-0" style={{ width: `${p.width_cm * k}%`, aspectRatio: String(p.width_cm / p.height_cm) }}>
                      <div className="absolute -inset-x-[3%] -bottom-[3%] h-[6%] rounded-[50%] bg-ink/25 blur-[6px]" />
                      <img src={`/products/stage/${p.slug}.png`} alt={p.name} className="relative h-full w-full object-contain" />
                      <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] tabular-nums text-ink-mute">{p.width_cm} cm</span>
                    </div>
                  ))}
                </div>
                <div className="absolute bottom-[10%] left-0 translate-y-[170%] text-[11px] text-ink-mute">
                  <span className="mb-1 block h-px bg-ink/40" style={{ width: `${100 * k}cqw` }} />1 m
                </div>
              </div>
            </div>
          )}
          <div className="overflow-x-auto p-4 md:p-8">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead>
                <tr>
                  <th className="w-28" />
                  {items.map((p) => (
                    <th key={p.slug} className="pb-5 pr-4 align-top font-normal">
                      <div className="flex items-start justify-between gap-2">
                        <div><p className="text-sm text-ink-mute">{p.category}</p><p className="font-display text-2xl leading-tight">{p.name}</p></div>
                        <button onClick={() => toggleCompare(p.slug)} aria-label={`Quitar ${p.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-ink/5"><IconClose width={16} height={16} /></button>
                      </div>
                      <button onClick={() => openProduct(p.slug)} className="mt-2 text-sm text-olive underline underline-offset-4">Ver ficha</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 border-t border-ink/10">
                {ROWS.map(([label, get, kind, unit]) => {
                  const vals = items.map(get)
                  const nums = kind === 'num' ? (vals as number[]) : []
                  const top = nums.length ? Math.max(...nums) : 0
                  const low = nums.length ? Math.min(...nums) : 0
                  return (
                    <tr key={label}>
                      <th scope="row" className="py-4 pr-4 text-sm font-normal text-ink-mute">{label}</th>
                      {items.map((p, i) => {
                        const v = vals[i]
                        return (
                          <td key={p.slug} className="py-4 pr-4 align-top">
                            {kind === 'num' ? (
                              <>
                                <span className={`tabular-nums ${items.length > 1 && v === low && low !== top ? 'font-medium text-olive' : ''}`}>
                                  {label === 'Precio' ? eur(v as number) : `${v} ${unit}`}
                                </span>
                                <span className="mt-1.5 block h-1 bg-ink/[0.07]"><span className="block h-full bg-olive/70" style={{ width: `${((v as number) / (label === 'Alto' ? maxH : label === 'Ancho' ? maxW : top || 1)) * 100}%` }} /></span>
                              </>
                            ) : v}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {items.length > 1 && <p className="mt-4 text-xs text-ink-mute">En verde, el valor más bajo de cada fila numérica.</p>}
            <div className="mt-6 flex justify-end"><Button variant="outline" size="sm" onClick={() => { clearCompare(); close() }}>Vaciar comparación</Button></div>
          </div>
        </div>
      </div>
    </Modal>
  )
}
