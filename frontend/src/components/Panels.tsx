import { useStore } from '../store'
import { eur, fmtDate } from '../lib'
import { Drawer, PanelHeader } from './Dialog'
import Stage from './Stage'
import { Button, IconDownload, IconHeart, IconTrash } from './ui'

export function FavoritesPanel() {
  const { products, favs, toggleFav, openProduct, setPanel } = useStore()
  const items = favs.map((s) => products.find((p) => p.slug === s)).filter((p) => !!p)
  const close = () => setPanel(null)
  return (
    <Drawer label="Favoritos" onClose={close}>
      <PanelHeader title="Favoritos" sub={items.length ? `${items.length} ${items.length === 1 ? 'pieza guardada' : 'piezas guardadas'} en este navegador` : undefined} onClose={close} />
      <div className="flex-1 overflow-y-auto px-6 py-2">
        {items.length === 0 ? (
          <div className="grid h-full place-items-center py-16 text-center">
            <div className="max-w-xs">
              <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-linen text-ink-mute"><IconHeart width={24} height={24} /></span>
              <p className="font-display text-3xl">Aún no has guardado nada</p>
              <p className="mt-2 text-ink-soft">Pulsa el corazón de cualquier pieza para tenerla a mano.</p>
              <Button className="mt-6" onClick={() => { close(); document.getElementById('catalogo')?.scrollIntoView() }}>Explorar el catálogo</Button>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-ink/10">
            {items.map((p) => p && (
              <li key={p.slug} className="flex items-center gap-4 py-4">
                <button onClick={() => openProduct(p.slug)} className="relative h-24 w-24 shrink-0 bg-linen" aria-label={`Ver ${p.name}`}><Stage p={p} floor={false} fit={88} maxH={72} bottom={14} /></button>
                <div className="min-w-0 flex-1">
                  <button onClick={() => openProduct(p.slug)} className="text-left"><p className="font-display text-2xl leading-tight hover:underline">{p.name}</p></button>
                  <p className="text-sm text-ink-mute">{p.category}</p>
                  <p className="mt-1 tabular-nums">{eur(p.price)}</p>
                </div>
                <button onClick={() => toggleFav(p.slug)} aria-label={`Quitar ${p.name} de favoritos`} className="grid h-10 w-10 place-items-center rounded-full text-olive hover:bg-ink/5"><IconHeart filled width={20} height={20} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  )
}

export function HistoryPanel() {
  const { history, removeHistory, clearHistory, openProduct, setPanel, products } = useStore()
  const close = () => setPanel(null)
  return (
    <Drawer label="Historial de visualizaciones" onClose={close}>
      <PanelHeader title="Mis visualizaciones" sub="Se guardan solo en este navegador (las 8 últimas)." onClose={close} />
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {history.length === 0 ? (
          <div className="grid h-full place-items-center py-16 text-center">
            <div className="max-w-xs">
              <p className="font-display text-3xl">Todavía no hay visualizaciones</p>
              <p className="mt-2 text-ink-soft">Cuando descargues o guardes una, aparecerá aquí.</p>
            </div>
          </div>
        ) : (
          <ul className="space-y-6">
            {history.map((h) => {
              const exists = products.some((p) => p.slug === h.slug)
              return (
                <li key={h.id}>
                  <img src={h.image} alt={`${h.name} en un espacio`} className="aspect-[3/2] w-full bg-linen object-cover" />
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-2xl leading-tight">{h.name}</p>
                      <p className="text-sm text-ink-mute">{fmtDate(h.at)} · {h.mode === 'ai' ? 'Con IA' : 'A escala'}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <a href={h.image} download={`morada-${h.slug}.jpg`} aria-label="Descargar" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5"><IconDownload width={18} height={18} /></a>
                      <button onClick={() => removeHistory(h.id)} aria-label="Eliminar" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5"><IconTrash width={18} height={18} /></button>
                    </div>
                  </div>
                  {exists && <button onClick={() => openProduct(h.slug)} className="mt-1 text-sm text-olive underline underline-offset-4">Ver la pieza</button>}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {history.length > 0 && <div className="border-t border-ink/10 px-6 py-4"><Button variant="outline" size="sm" onClick={clearHistory}>Vaciar historial</Button></div>}
    </Drawer>
  )
}
