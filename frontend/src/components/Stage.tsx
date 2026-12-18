import { useEffect, useState } from 'react'
import type { Product } from '../types'

type P = Pick<Product, 'slug' | 'name' | 'image_url' | 'width_cm' | 'height_cm'>

/** Foto fija de un mueble con suelo y sombra de contacto. Rellena a su contenedor (relative). */
export default function Stage({ p, cota = false, floor = true, fit = 84, maxH = 74, bottom = 15 }:
  { p: P; cota?: boolean; floor?: boolean; fit?: number; maxH?: number; bottom?: number }) {
  const ratio = p.width_cm / p.height_cm
  const [fb, setFb] = useState(0)
  useEffect(() => setFb(0), [p.slug])
  return (
    <div className="absolute inset-0 [container-type:size]">
      {floor && <div className="absolute inset-x-0 bottom-0 bg-ink/[0.045]" style={{ height: `${bottom}%` }} />}
      <div className="absolute left-1/2 -translate-x-1/2"
        style={{ bottom: `${bottom}cqh`, width: `min(${fit}cqw, ${(maxH * ratio).toFixed(2)}cqh)`, aspectRatio: String(ratio) }}>
        <div className="pointer-events-none absolute -inset-x-[3%] -bottom-[3%] h-[7%] rounded-[50%] bg-ink/30 blur-[7px]" />
        {fb < 2 ? (
          <img src={fb === 0 ? `/products/stage/${p.slug}.png` : p.image_url} alt={p.name} draggable={false}
            onError={() => setFb((n) => n + 1)}
            className={`relative h-full w-full object-contain ${fb === 1 ? 'mix-blend-multiply' : ''}`} />
        ) : (
          <div className="relative grid h-full w-full place-items-center bg-sand/60 font-display text-5xl text-ink/30">{p.name[0]}</div>
        )}
        {cota && (
          <div className="pointer-events-none absolute inset-x-0 top-full mt-5 h-3 opacity-0 transition duration-500 group-hover:opacity-100">
            <span className="absolute inset-x-0 top-1/2 h-px origin-left scale-x-0 bg-ink/55 transition duration-700 ease-out group-hover:scale-x-100" />
            <span className="absolute left-0 top-0 h-full w-px bg-ink/55" /><span className="absolute right-0 top-0 h-full w-px bg-ink/55" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ivory/90 px-2 py-0.5 text-[11px] tabular-nums text-ink-soft">{p.width_cm} cm</span>
          </div>
        )}
      </div>
    </div>
  )
}
