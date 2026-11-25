import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { onCelebrate } from '../lib/motion'

const COLORS = ['#16a06b', '#c8f169', '#7c5cff', '#f5a524', '#f2558a', '#2e9bff']
const SHAPES = ['50%', '3px', '0']

interface Piece {
  id: number
  left: number
  dx: number
  dy: number
  rot: number
  size: number
  color: string
  radius: string
  delay: number
}

let seq = 0
function burst(): Piece[] {
  // Pseudoaleatorio determinista por ráfaga: no necesita Math.random para verse variado.
  const out: Piece[] = []
  const base = ++seq * 7919
  for (let i = 0; i < 70; i++) {
    const h = (base + i * 2654435761) >>> 0
    const r = (n: number) => ((h >>> n) % 1000) / 1000
    out.push({
      id: base + i,
      left: 10 + r(0) * 80,
      dx: (r(3) - 0.5) * 320,
      dy: 380 + r(7) * 420,
      rot: (r(11) - 0.5) * 1080,
      size: 6 + r(13) * 8,
      color: COLORS.at(i % COLORS.length)!,
      radius: SHAPES.at(i % SHAPES.length)!,
      delay: r(17) * 0.25,
    })
  }
  return out
}

export function Confetti() {
  const [pieces, setPieces] = useState<Piece[]>([])
  const [label, setLabel] = useState('')
  useEffect(
    () =>
      onCelebrate((l) => {
        setPieces(burst())
        setLabel(l)
        window.setTimeout(() => {
          setPieces([])
          setLabel('')
        }, 2200)
      }),
    [],
  )
  if (!pieces.length) return null
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-[18%] block"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size * (p.radius === '0' ? 0.45 : 1),
              background: p.color,
              borderRadius: p.radius,
              animation: `confetti-fall 1.7s cubic-bezier(.2,.7,.4,1) ${p.delay}s both`,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rot}deg`,
            } as React.CSSProperties
          }
        />
      ))}
      {label && (
        <div className="absolute inset-x-0 top-[30%] flex justify-center">
          <div className="anim-pop rounded-[22px] bg-white px-6 py-4 text-center text-lg font-extrabold shadow-[var(--shadow-lift)]">{label}</div>
        </div>
      )}
    </div>,
    document.body,
  )
}
