import { ReactNode, useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'framer-motion'

type Props = {
  before: string; after: string; beforeAlt?: string; afterAlt?: string
  beforeLabel?: string; afterLabel?: string; intro?: boolean; className?: string; children?: ReactNode
}

/** Comparador antes/después: arrastrable con ratón y táctil, y accesible con teclado (flechas, Inicio, Fin). */
export default function CompareSlider({ before, after, beforeAlt = 'Antes', afterAlt = 'Después', beforeLabel = 'Antes', afterLabel = 'Después', intro = false, className = '', children }: Props) {
  const [pos, setPos] = useState(intro ? 94 : 50)
  const [ratio, setRatio] = useState(3 / 2)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })

  useEffect(() => {
    if (!intro || !inView) return
    const c = animate(94, 50, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: setPos })
    return () => c.stop()
  }, [intro, inView])

  const move = (x: number) => {
    const r = ref.current!.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)))
  }
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 5
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - step))
    else if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + step))
    else if (e.key === 'Home') setPos(0)
    else if (e.key === 'End') setPos(100)
    else return
    e.preventDefault()
  }

  return (
    <div ref={ref} style={{ aspectRatio: String(ratio) }}
      className={`relative cursor-ew-resize touch-none select-none overflow-hidden bg-linen ${className}`}
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest('[role=slider]')) return; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX) }}
      onPointerMove={(e) => { if (e.buttons) move(e.clientX) }}>
      <img src={after} alt={afterAlt} draggable={false} className="absolute inset-0 h-full w-full object-cover"
        onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} />
      <img src={before} alt={beforeAlt} draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      {children}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/75 px-3 py-1 text-xs text-ivory backdrop-blur">{beforeLabel}</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-ivory/90 px-3 py-1 text-xs text-ink backdrop-blur">{afterLabel}</span>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-ivory shadow-[0_0_0_1px_rgba(0,0,0,.08)]" style={{ left: `${pos}%` }}>
        <button role="slider" aria-label="Comparar antes y después" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
          onKeyDown={onKey}
          className="pointer-events-auto absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ivory text-ink shadow-lg outline-none ring-olive transition focus-visible:ring-2">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 7-5 5 5 5M15 7l5 5-5 5" /></svg>
        </button>
      </div>
    </div>
  )
}
