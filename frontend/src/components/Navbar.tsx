import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useDialog } from '../hooks'
import { useStore } from '../store'
import { IconClock, IconClose, IconCompare, IconHeart, IconMenu } from './ui'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <a href="#inicio" aria-label="Morada, inicio" className={`inline-flex items-center gap-3 ${className}`}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden><rect x="1.5" y="1.5" width="21" height="21" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><rect x="5" y="12" width="9" height="6" rx="1" className="fill-olive-soft" /></svg>
      <span className="font-display text-[1.65rem] uppercase leading-none tracking-[0.2em]">Morada</span>
    </a>
  )
}

const LINKS = [['Catálogo', '#catalogo'], ['Ambientes', '#ambientes'], ['Visualizar', '#visualizar']]

function Badge({ n }: { n: number }) {
  return n > 0 ? <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-olive px-1 text-[10px] font-medium tabular-nums text-ivory">{n}</span> : null
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useDialog(ref, onClose)
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Menú" tabIndex={-1}
      className="fixed inset-0 z-[55] flex flex-col bg-ivory px-6 pb-10 pt-4 outline-none"
      initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      <div className="flex h-12 items-center justify-between">
        <Logo />
        <button onClick={onClose} aria-label="Cerrar menú" className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink/5"><IconClose /></button>
      </div>
      <nav className="mt-16 flex flex-col gap-2">
        {LINKS.map(([t, h], i) => (
          <motion.a key={h} href={h} onClick={onClose} className="border-b border-ink/10 py-4 font-display text-[3.2rem] leading-none"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>{t}</motion.a>
        ))}
      </nav>
      <p className="mt-auto max-w-xs text-sm text-ink-mute">Muebles con medidas reales. Colócalos a escala en una foto de tu espacio antes de comprarlos.</p>
    </motion.div>
  )
}

export default function Navbar() {
  const { favs, compare, history, setPanel } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const icon = 'relative grid h-11 w-11 place-items-center rounded-full transition hover:bg-ink/5'
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 transition duration-500 ${scrolled ? 'border-b border-ink/10 bg-ivory/85 backdrop-blur-md' : 'border-b border-transparent'}`}>
        <div className="mx-auto flex h-[68px] max-w-page items-center justify-between px-5 md:px-8">
          <Logo />
          <nav className="hidden items-center gap-10 text-[15px] md:flex" aria-label="Principal">
            {LINKS.map(([t, h]) => (
              <a key={h} href={h} className="group relative py-2">{t}<span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink transition duration-500 ease-out group-hover:scale-x-100" /></a>
            ))}
          </nav>
          <div className="flex items-center gap-0.5">
            {history.length > 0 && <button onClick={() => setPanel('history')} className={icon} aria-label={`Mis visualizaciones (${history.length})`}><IconClock /></button>}
            <button onClick={() => setPanel('compare')} className={icon} aria-label={`Comparar (${compare.length})`}><IconCompare /><Badge n={compare.length} /></button>
            <button onClick={() => setPanel('favorites')} className={icon} aria-label={`Favoritos (${favs.length})`}><IconHeart /><Badge n={favs.length} /></button>
            <button onClick={() => setOpen(true)} className={`${icon} md:hidden`} aria-label="Abrir menú"><IconMenu /></button>
          </div>
        </div>
      </header>
      <AnimatePresence>{open && <MobileMenu onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}
