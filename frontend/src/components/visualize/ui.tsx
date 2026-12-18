import { ReactNode, useState } from 'react'
import type { Fit, Product } from '../../types'
import { dims } from '../../lib'
import Stage from '../Stage'
import { IconCheck, IconInfo, IconUpload, IconWarn } from '../ui'

export function Dropzone({ onFile, compact = false, label = 'Arrastra aquí la foto de tu espacio' }:
  { onFile: (f: File) => void; compact?: boolean; label?: string }) {
  const [drag, setDrag] = useState(false)
  return (
    <label onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) onFile(f) }}
      className={`group relative grid cursor-pointer place-items-center overflow-hidden border border-dashed p-8 text-center transition duration-300 focus-within:ring-2 focus-within:ring-olive ${compact ? 'min-h-[220px]' : 'min-h-[360px] lg:min-h-[460px]'} ${drag ? 'border-olive bg-olive-mist/60' : 'border-ink/30 bg-linen/60 hover:border-olive hover:bg-linen'}`}>
      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = '' }} />
      <div className="max-w-xs">
        <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-ivory text-olive transition group-hover:scale-105"><IconUpload width={24} height={24} /></span>
        <p className="font-display text-3xl leading-tight">{label}</p>
        <p className="mt-3 text-sm text-ink-mute">o haz clic para elegirla · JPG, PNG o WebP</p>
      </div>
    </label>
  )
}

export function PhotoTips() {
  const tips = [
    ['De frente a la pared', 'Sin ángulos ni gran angular: la escala será más fiable.'],
    ['Con el suelo a la vista', 'Así podrás apoyar el mueble donde irá.'],
    ['Con algo que puedas medir', 'Una puerta, una ventana o el propio hueco.'],
    ['Con buena luz', 'Mejor de día y sin sombras fuertes.'],
  ]
  return (
    <ul className="space-y-4">
      {tips.map(([t, d]) => (
        <li key={t} className="flex gap-3">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-olive-mist text-olive"><IconCheck width={14} height={14} /></span>
          <p className="text-[15px] leading-snug"><b className="font-medium">{t}.</b> <span className="text-ink-soft">{d}</span></p>
        </li>
      ))}
    </ul>
  )
}

export function PieceCard({ p }: { p: Product }) {
  return (
    <div className="flex items-center gap-4 border border-ink/10 bg-linen/60 p-3">
      <div className="relative h-16 w-20 shrink-0 bg-linen"><Stage p={p} floor={false} bottom={8} maxH={80} fit={90} /></div>
      <div className="min-w-0">
        <p className="truncate font-display text-xl leading-tight">{p.name}</p>
        <p className="text-sm tabular-nums text-ink-mute">{dims(p)}</p>
        <p className="text-xs text-ink-mute">ancho × fondo × alto</p>
      </div>
    </div>
  )
}

const FIT = {
  fits: { box: 'border-olive/30 bg-olive-mist/60', Icon: IconCheck, title: 'Según tus medidas, cabe' },
  tight: { box: 'border-amber-700/30 bg-amber-100/70', Icon: IconWarn, title: 'Cabe, pero muy justo' },
  too_large: { box: 'border-clay/40 bg-clay/10', Icon: IconWarn, title: 'No cabe en el espacio indicado' },
  unknown: { box: 'border-ink/15 bg-linen', Icon: IconInfo, title: 'Sin medidas del espacio' },
} as const

export function FitBanner({ fit }: { fit: Fit }) {
  const s = FIT[fit.verdict]
  return (
    <div className={`border p-4 text-sm ${s.box}`} role="status">
      <p className="flex items-center gap-2 font-medium"><s.Icon width={18} height={18} />{s.title}</p>
      <ul className="mt-2 space-y-1 text-ink-soft">{fit.messages.map((m) => <li key={m}>{m}</li>)}</ul>
    </div>
  )
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return <p className="flex gap-2 text-xs leading-relaxed text-ink-mute"><IconInfo width={16} height={16} className="mt-px shrink-0" /><span>{children}</span></p>
}

export function StepBar({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-3 text-sm" aria-label="Progreso">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-3" aria-current={i === current ? 'step' : undefined}>
          <span className={`grid h-7 w-7 place-items-center rounded-full text-xs tabular-nums transition ${i < current ? 'bg-olive text-ivory' : i === current ? 'border border-olive bg-olive-mist text-olive' : 'border border-ink/20 text-ink-mute'}`}>
            {i < current ? <IconCheck width={14} height={14} /> : i + 1}
          </span>
          <span className={i === current ? 'font-medium' : 'text-ink-mute'}>{s}</span>
          {i < steps.length - 1 && <span className="h-px w-6 bg-ink/20 sm:w-10" />}
        </li>
      ))}
    </ol>
  )
}

export const fieldCls = 'w-full border border-ink/20 bg-ivory px-3.5 py-3 text-[15px] outline-none transition placeholder:text-ink-mute/70 focus:border-olive focus:ring-1 focus:ring-olive'

export function Slider({ label, value, min, max, set, unit = '', hint }:
  { label: string; value: number; min: number; max: number; set: (n: number) => void; unit?: string; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span>{label}</span><span className="tabular-nums text-ink-mute">{value}{unit}</span></span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => set(+e.target.value)} className="mt-1.5 w-full" />
      {hint && <span className="text-xs text-ink-mute">{hint}</span>}
    </label>
  )
}
