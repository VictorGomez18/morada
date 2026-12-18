import { ButtonHTMLAttributes, ReactNode, SVGProps } from 'react'
import { motion } from 'framer-motion'

type IP = SVGProps<SVGSVGElement>
const base = (p: IP): IP => ({
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5,
  strokeLinecap: 'round', strokeLinejoin: 'round', width: 20, height: 20, 'aria-hidden': true, ...p,
})
export const IconHeart = ({ filled, ...p }: IP & { filled?: boolean }) => (
  <svg {...base(p)} fill={filled ? 'currentColor' : 'none'}><path d="M12 20.5s-7.2-4.4-9.3-8.6C1.1 8.6 2.8 4.8 6.4 4.8c2 0 3.6 1 5.6 3.1 2-2.1 3.6-3.1 5.6-3.1 3.6 0 5.3 3.8 3.7 7.1-2.1 4.2-9.3 8.6-9.3 8.6Z" /></svg>
)
export const IconMenu = (p: IP) => <svg {...base(p)}><path d="M4 8h16M4 16h16" /></svg>
export const IconClose = (p: IP) => <svg {...base(p)}><path d="m6 6 12 12M18 6 6 18" /></svg>
export const IconArrow = (p: IP) => <svg {...base(p)}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
export const IconUpload = (p: IP) => <svg {...base(p)}><path d="M12 16V4m-5 5 5-5 5 5M4 20h16" /></svg>
export const IconDownload = (p: IP) => <svg {...base(p)}><path d="M12 4v12m-5-5 5 5 5-5M4 20h16" /></svg>
export const IconCheck = (p: IP) => <svg {...base(p)}><path d="m5 12.5 4.5 4.5L19 7" /></svg>
export const IconPlus = (p: IP) => <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>
export const IconClock = (p: IP) => <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
export const IconCompare = (p: IP) => <svg {...base(p)}><rect x="3.5" y="5" width="7" height="14" rx="1" /><rect x="13.5" y="9" width="7" height="10" rx="1" /></svg>
export const IconSearch = (p: IP) => <svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
export const IconSliders = (p: IP) => <svg {...base(p)}><path d="M4 7h8m4 0h4M4 17h4m4 0h8" /><circle cx="14" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
export const IconSpark = (p: IP) => <svg {...base(p)}><path d="M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M18 6l-2.5 2.5m-7 7L6 18" /></svg>
export const IconInfo = (p: IP) => <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 8h.01" /></svg>
export const IconWarn = (p: IP) => <svg {...base(p)}><path d="m12 4 9 16H3L12 4Zm0 6v4m0 3h.01" /></svg>
export const IconTrash = (p: IP) => <svg {...base(p)}><path d="M5 7h14M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>

type Variant = 'primary' | 'outline' | 'ghost' | 'light' | 'dark'
const sizes = { sm: 'px-4 py-2 text-sm', md: 'px-6 py-3.5 text-[15px]', lg: 'px-8 py-4 text-base' }
const variants: Record<Variant, string> = {
  primary: 'bg-olive text-ivory hover:bg-olive-deep',
  outline: 'border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-ivory',
  ghost: 'text-ink hover:bg-ink/5',
  light: 'bg-ivory text-ink hover:bg-white',
  dark: 'bg-ink text-ivory hover:bg-olive',
}
export const btn = (variant: Variant = 'primary', size: keyof typeof sizes = 'md', extra = '') =>
  `inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-medium transition duration-300 ease-out active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 ${sizes[size]} ${variants[variant]} ${extra}`

export function Button({ variant, size, icon, iconRight, className = '', children, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof sizes; icon?: ReactNode; iconRight?: ReactNode }) {
  return (
    <button {...rest} className={btn(variant, size, className)}>
      {icon}{children}{iconRight}
    </button>
  )
}

/** Aparición al entrar en pantalla: 'rise' para textos, 'mask' (cortina) para imágenes. */
export function Reveal({ children, delay = 0, className = '', variant = 'rise' }:
  { children: ReactNode; delay?: number; className?: string; variant?: 'rise' | 'mask' }) {
  const mask = variant === 'mask'
  return (
    <motion.div className={className}
      initial={mask ? { clipPath: 'inset(0 0 100% 0)' } : { opacity: 0, y: 22 }}
      whileInView={mask ? { clipPath: 'inset(0 0 0% 0)' } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: mask ? 1.1 : 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

export function SectionTitle({ kicker, title, children, light = false, className = '' }:
  { kicker?: string; title: ReactNode; children?: ReactNode; light?: boolean; className?: string }) {
  return (
    <div className={className}>
      {kicker && <p className={`mb-4 flex items-center gap-3 text-sm ${light ? 'text-ivory/70' : 'text-ink-mute'}`}><span className={`h-px w-8 ${light ? 'bg-ivory/40' : 'bg-ink/30'}`} />{kicker}</p>}
      <h2 className="text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[.98] tracking-[-0.02em]">{title}</h2>
      {children && <p className={`mt-5 max-w-xl text-lg leading-relaxed ${light ? 'text-ivory/75' : 'text-ink-soft'}`}>{children}</p>}
    </div>
  )
}
