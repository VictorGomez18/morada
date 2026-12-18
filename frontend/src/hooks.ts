import { RefObject, useCallback, useEffect, useRef, useState } from 'react'

/** useState persistido en localStorage (tolera modo privado o cuota llena). */
export function useLocalStorage<T>(key: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : init } catch { return init }
  })
  const set = useCallback((n: T | ((p: T) => T)) => {
    setV((p) => {
      const nv = typeof n === 'function' ? (n as (p: T) => T)(p) : n
      try { localStorage.setItem(key, JSON.stringify(nv)) } catch { /* cuota llena o sin acceso */ }
      return nv
    })
  }, [key])
  return [v, set]
}

/** Comportamiento accesible de diálogo: foco atrapado, Escape, bloqueo de scroll y restauración del foco. */
export function useDialog(ref: RefObject<HTMLElement>, onClose: () => void) {
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const el = ref.current
    const prev = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusables = () =>
      Array.from(el?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])') ?? [])
        .filter((n) => n.offsetParent !== null)
    el?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current() }
      if (e.key !== 'Tab') return
      const f = focusables()
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      prev?.focus?.()
    }
  }, [ref])
}
