import { useEffect, useRef, useState } from 'react'

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

/** Anima un número desde su valor anterior hasta el nuevo (cuenta rápida con frenada suave). */
export function useCountUp(target: number, ms = 700): number {
  const [shown, setShown] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    if (reducedMotion()) {
      from.current = target
      setShown(target)
      return
    }
    const start = performance.now()
    const a = from.current
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      const eased = 1 - Math.pow(1 - p, 3)
      const v = a + (target - a) * eased
      setShown(v)
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      from.current = target
    }
  }, [target, ms])
  return shown
}

/** true tras el primer pintado: para animar barras y anillos desde cero al aparecer. */
export function useMounted(): boolean {
  const [m, setM] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setM(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return m
}

type Listener = (label: string) => void
const listeners = new Set<Listener>()
/** Lanza confeti en toda la pantalla (logros: agua, objetivo del día, compra hecha). */
export function celebrate(label = ''): void {
  if (reducedMotion()) return
  listeners.forEach((l) => l(label))
}
export function onCelebrate(l: Listener): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}
