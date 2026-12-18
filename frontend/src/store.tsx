import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getHealth, getProducts } from './api'
import { useLocalStorage } from './hooks'
import type { HistoryItem, Panel, Product, SheetMode } from './types'

const MAX_COMPARE = 3
const MAX_HISTORY = 8

type Store = {
  products: Product[]; status: 'loading' | 'ok' | 'error'; reload: () => void
  favs: string[]; isFav: (s: string) => boolean; toggleFav: (s: string) => void
  compare: string[]; toggleCompare: (s: string) => void; clearCompare: () => void; compareFull: boolean
  history: HistoryItem[]; addHistory: (i: Omit<HistoryItem, 'id' | 'at'>) => void
  removeHistory: (id: string) => void; clearHistory: () => void
  openSlug: string | null; openMode: SheetMode; openProduct: (slug: string, mode?: SheetMode) => void; closeProduct: () => void
  panel: Panel; setPanel: (p: Panel) => void
  collection: string | null; setCollection: (id: string | null) => void
  ai: { available: boolean; preferred: boolean }
}

const Ctx = createContext<Store | null>(null)
export const useStore = () => {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore fuera de StoreProvider')
  return s
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [status, setStatus] = useState<Store['status']>('loading')
  const [favs, setFavs] = useLocalStorage<string[]>('morada:favs', [])
  const [compare, setCompare] = useLocalStorage<string[]>('morada:compare', [])
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('morada:history', [])
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const [openMode, setOpenMode] = useState<SheetMode>('detail')
  const [panel, setPanel] = useState<Panel>(null)
  const [collection, setCollection] = useState<string | null>(null)
  const [gemini, setGemini] = useState(false)
  const forceAi = import.meta.env.VITE_VISUALIZER_MODE === 'ai'

  const load = useCallback(() => {
    setStatus('loading')
    getProducts().then((p) => { setProducts(p); setStatus('ok') }).catch(() => setStatus('error'))
  }, [])
  useEffect(load, [load])
  useEffect(() => { getHealth().then((h) => setGemini(!!h?.gemini)) }, [])

  // Si el catálogo cambia, se descartan favoritos/comparaciones de piezas que ya no existen.
  const slugs = useMemo(() => new Set(products.map((p) => p.slug)), [products])
  const validFavs = useMemo(() => (status === 'ok' ? favs.filter((s) => slugs.has(s)) : favs), [favs, slugs, status])
  const validCompare = useMemo(() => (status === 'ok' ? compare.filter((s) => slugs.has(s)) : compare), [compare, slugs, status])

  const value: Store = {
    products, status, reload: load,
    favs: validFavs, isFav: (s) => validFavs.includes(s),
    toggleFav: (s) => setFavs((f) => (f.includes(s) ? f.filter((x) => x !== s) : [...f, s])),
    compare: validCompare, compareFull: validCompare.length >= MAX_COMPARE,
    toggleCompare: (s) => setCompare((c) => (c.includes(s) ? c.filter((x) => x !== s) : c.length >= MAX_COMPARE ? c : [...c, s])),
    clearCompare: () => setCompare([]),
    history,
    addHistory: (i) => setHistory((h) => [{ ...i, id: crypto.randomUUID(), at: Date.now() }, ...h].slice(0, MAX_HISTORY)),
    removeHistory: (id) => setHistory((h) => h.filter((x) => x.id !== id)),
    clearHistory: () => setHistory([]),
    openSlug, openMode,
    openProduct: (slug, mode = 'detail') => { setPanel(null); setOpenMode(mode); setOpenSlug(slug) },
    closeProduct: () => setOpenSlug(null),
    panel, setPanel,
    collection, setCollection,
    ai: { available: forceAi || gemini, preferred: forceAi },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
