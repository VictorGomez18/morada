import { ReactNode, useRef } from 'react'
import { motion } from 'framer-motion'
import { useDialog } from '../hooks'
import { IconClose } from './ui'

type Props = { label: string; onClose: () => void; children: ReactNode; className?: string }

export function Modal({ label, onClose, children, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useDialog(ref, onClose)
  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end justify-center md:items-center md:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <div className="absolute inset-0 bg-ink/55 backdrop-blur-sm" onClick={onClose} />
      <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className={`relative w-full overflow-hidden bg-ivory outline-none md:rounded-md ${className}`}
        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 34, stiffness: 320 }}>
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Drawer({ label, onClose, children }: Omit<Props, 'className'>) {
  const ref = useRef<HTMLDivElement>(null)
  useDialog(ref, onClose)
  return (
    <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={onClose} />
      <motion.aside ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-ivory outline-none"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 36, stiffness: 320 }}>
        {children}
      </motion.aside>
    </motion.div>
  )
}

export function PanelHeader({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-6 py-5">
      <div>
        <h2 className="text-3xl leading-none">{title}</h2>
        {sub && <p className="mt-2 text-sm text-ink-mute">{sub}</p>}
      </div>
      <button onClick={onClose} aria-label="Cerrar" className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-ink/5"><IconClose /></button>
    </div>
  )
}
