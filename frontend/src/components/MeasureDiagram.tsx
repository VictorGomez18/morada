import { motion, type SVGMotionProps } from 'framer-motion'
import type { Product } from '../types'

const draw = (delay: number): SVGMotionProps<SVGPathElement> => ({
  pathLength: 1, strokeDasharray: 1, initial: { strokeDashoffset: 1 }, animate: { strokeDashoffset: 0 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] },
})

/** Ficha técnica: alzado con cotas de ancho y alto, y vista en planta con el fondo. */
export default function MeasureDiagram({ p }: { p: Product }) {
  const s = Math.min(380 / p.width_cm, 270 / p.height_cm)
  const w = p.width_cm * s, h = p.height_cm * s
  const x0 = 60 + (380 - w) / 2, base = 310, y0 = base - h
  const s2 = Math.min(220 / p.width_cm, 96 / p.depth_cm)
  const pw = p.width_cm * s2, pd = p.depth_cm * s2
  const text = { fill: '#4A453D', fontSize: 13, fontFamily: 'inherit' } as const
  return (
    <svg viewBox="0 0 560 520" className="h-full w-full" role="img" aria-label={`Medidas de ${p.name}: ${p.width_cm} de ancho, ${p.depth_cm} de fondo y ${p.height_cm} de alto, en centímetros`}>
      <text x="40" y="34" {...text} fontSize={12}>Alzado frontal</text>
      <line x1="30" x2="530" y1={base} y2={base} stroke="#211E1A" strokeOpacity=".25" />
      <rect x={x0} y={y0} width={w} height={h} fill="none" stroke="#4D5532" strokeOpacity=".5" strokeDasharray="4 4" />
      <image href={`/products/stage/${p.slug}.png`} x={x0} y={y0} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
      {/* cota ancho */}
      <motion.path d={`M${x0} ${base + 30}H${x0 + w}M${x0} ${base + 22}v16M${x0 + w} ${base + 22}v16`} stroke="#211E1A" strokeWidth="1.2" fill="none" {...draw(0.2)} />
      <text x={x0 + w / 2} y={base + 56} textAnchor="middle" {...text} fontSize={15}>{p.width_cm} cm</text>
      {/* cota alto */}
      <motion.path d={`M${x0 + w + 30} ${y0}V${base}M${x0 + w + 22} ${y0}h16M${x0 + w + 22} ${base}h16`} stroke="#211E1A" strokeWidth="1.2" fill="none" {...draw(0.5)} />
      <text transform={`translate(${x0 + w + 52} ${y0 + h / 2}) rotate(-90)`} textAnchor="middle" {...text} fontSize={15}>{p.height_cm} cm</text>
      {/* planta */}
      <text x="40" y="404" {...text} fontSize={12}>Vista en planta</text>
      <rect x="40" y="418" width={pw} height={pd} fill="#DCDFC8" stroke="#4D5532" strokeWidth="1.2" />
      <motion.path d={`M${40 + pw + 14} 418V${418 + pd}M${40 + pw + 8} 418h12M${40 + pw + 8} ${418 + pd}h12`} stroke="#211E1A" strokeWidth="1.2" fill="none" {...draw(0.8)} />
      <text x={40 + pw + 30} y={418 + pd / 2 + 5} {...text} fontSize={14}>{p.depth_cm} cm</text>
      <text x={40 + pw / 2} y={418 + pd + 20} textAnchor="middle" {...text} fontSize={12}>{p.width_cm} cm</text>
    </svg>
  )
}
