import { useMemo, useState } from 'react'
import { Bar, Card, Empty, fmt, Segmented } from '../components/ui'
import { dayMonth, lastNDays, shortWeekday } from '../lib/dates'
import { macroSplit, sum } from '../lib/nutrition'
import { useApp, useCollection } from '../lib/store'

export function Progress() {
  const { settings } = useApp()
  const diary = useCollection('diary')
  const water = useCollection('water')
  const [range, setRange] = useState<'7' | '30'>('7')
  const days = useMemo(() => lastNDays(Number(range)), [range])
  const goal = settings.goals.kcal

  const stats = useMemo(() => {
    const perDay = days.map((d) => {
      const e = diary.filter((x) => x.date === d)
      return { date: d, n: sum(e), count: e.length, water: water.find((w) => w.date === d)?.ml ?? 0 }
    })
    const logged = perDay.filter((d) => d.count > 0)
    const avg = logged.length ? sum(logged.map((d) => d.n)) : null
    const avgN = avg
      ? {
          kcal: avg.kcal / logged.length,
          protein: avg.protein / logged.length,
          carbs: avg.carbs / logged.length,
          fat: avg.fat / logged.length,
          fiber: avg.fiber / logged.length,
        }
      : null
    const waterDays = perDay.filter((d) => d.water > 0)
    const avgWater = waterDays.length ? waterDays.reduce((a, d) => a + d.water, 0) / waterDays.length : 0
    const counts = new Map<string, number>()
    for (const e of diary.filter((x) => days.includes(x.date))) counts.set(e.name, (counts.get(e.name) ?? 0) + 1)
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
    const inRange = logged.filter((d) => Math.abs(d.n.kcal - goal) <= goal * 0.1).length
    return { perDay, logged, avgN, avgWater, top, inRange }
  }, [diary, water, days, goal])

  const max = Math.max(goal * 1.2, ...stats.perDay.map((d) => d.n.kcal))
  const H = 140
  const barW = range === '7' ? 30 : 7
  const gap = range === '7' ? 14 : 3
  const W = stats.perDay.length * (barW + gap)
  const split = stats.avgN ? macroSplit(stats.avgN) : null
  const g = settings.goals

  return (
    <div className="space-y-4">
      <Segmented
        options={[
          { id: '7', label: 'Últimos 7 días' },
          { id: '30', label: 'Últimos 30 días' },
        ]}
        value={range}
        onChange={setRange}
      />

      {stats.logged.length === 0 ? (
        <Empty icon="📈" title="Aún no hay datos" text="Registra tus comidas y aquí verás tu evolución." />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['Media diaria', `${fmt(stats.avgN!.kcal)}`, 'kcal'],
              ['Días registrados', `${stats.logged.length}`, `de ${days.length}`],
              ['Cerca del objetivo', `${stats.inRange}`, 'días (±10%)'],
            ].map(([l, v, s]) => (
              <Card key={l} className="anim-pop p-3.5 text-center">
                <div className="tabular text-[26px] leading-none font-extrabold tracking-tight">{v}</div>
                <div className="mt-1 text-[11px] font-semibold text-muted">{s}</div>
                <div className="mt-1.5 text-[12px] leading-tight font-extrabold">{l}</div>
              </Card>
            ))}
          </div>

          <Card>
            <h3 className="mb-4 text-[17px] font-extrabold">Energía por día</h3>
            <div className="overflow-x-auto">
              <svg width={Math.max(W, 280)} height={H + 24} role="img" aria-label="Gráfico de calorías diarias">
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#16a06b" />
                    <stop offset="1" stopColor="#0b6e49" />
                  </linearGradient>
                </defs>
                <line
                  x1={0}
                  x2={Math.max(W, 280)}
                  y1={H - (goal / max) * H}
                  y2={H - (goal / max) * H}
                  stroke="#0f1a14" strokeOpacity={0.35}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                {stats.perDay.map((d, i) => {
                  const h = (d.n.kcal / max) * H
                  const x = i * (barW + gap) + gap / 2
                  return (
                    <g key={d.date}>
                      <rect
                        className="anim-grow-y"
                        style={{ animationDelay: `${i * (range === '7' ? 60 : 15)}ms` }}
                        x={x}
                        y={H - h}
                        width={barW}
                        height={Math.max(h, d.count ? 2 : 0)}
                        rx={range === '7' ? 10 : 3}
                        fill={d.n.kcal > goal * 1.1 ? '#f5a524' : 'url(#barGrad)'}
                      >
                        <title>
                          {dayMonth(d.date)}: {fmt(d.n.kcal)} kcal
                        </title>
                      </rect>
                      {(range === '7' || i % 5 === 0) && (
                        <text x={x + barW / 2} y={H + 16} textAnchor="middle" fontSize={10} fill="#6b7570" fontWeight={700}>
                          {range === '7' ? shortWeekday(d.date) : dayMonth(d.date)}
                        </text>
                      )}
                    </g>
                  )
                })}
              </svg>
            </div>
            <p className="mt-2 text-xs text-muted">
              <span className="font-bold text-ink">- - -</span> objetivo ({fmt(goal)} kcal). Ámbar: más de un 10% por encima.
            </p>
          </Card>

          {split && (
            <Card>
              <h3 className="mb-4 text-[17px] font-extrabold">Reparto medio de macronutrientes</h3>
              <div className="anim-grow-x mb-3 flex h-4 overflow-hidden rounded-full">
                <div style={{ width: `${split.protein}%`, background: 'var(--color-protein)' }} />
                <div style={{ width: `${split.carbs}%`, background: 'var(--color-carbs)' }} />
                <div style={{ width: `${split.fat}%`, background: 'var(--color-fat)' }} />
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-[#a3aaa6]">
                    <th className="font-medium"></th>
                    <th className="font-medium">Media</th>
                    <th className="font-medium">Tu reparto</th>
                    <th className="font-medium">Objetivo</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ['Proteína', stats.avgN!.protein, split.protein, g.proteinPct, 'text-protein'],
                      ['Hidratos', stats.avgN!.carbs, split.carbs, g.carbsPct, 'text-carbs'],
                      ['Grasa', stats.avgN!.fat, split.fat, g.fatPct, 'text-fat'],
                    ] as const
                  ).map(([l, grams, pct, target, c]) => (
                    <tr key={l}>
                      <td className={`py-1 font-semibold ${c}`}>{l}</td>
                      <td>{fmt(grams)} g</td>
                      <td>{fmt(pct)}%</td>
                      <td className="text-muted">{target}%</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-1 font-semibold text-muted">Fibra</td>
                    <td>{fmt(stats.avgN!.fiber)} g</td>
                    <td colSpan={2} className="text-xs text-muted">
                      Referencia general adultos: ≥25 g/día
                    </td>
                  </tr>
                </tbody>
              </table>
            </Card>
          )}

          <Card>
            <h3 className="mb-3 text-[17px] font-extrabold">Hidratación media</h3>
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-water">{fmt(stats.avgWater / 1000, 2)} L</span>
              <Bar value={stats.avgWater} max={g.waterMl} color="var(--color-water)" className="flex-1" />
            </div>
          </Card>

          {stats.top.length > 0 && (
            <Card>
              <h3 className="mb-3 text-[17px] font-extrabold">Lo que más registras</h3>
              <ol className="space-y-1 text-sm">
                {stats.top.map(([n, c], i) => (
                  <li key={n} className="flex justify-between">
                    <span>
                      {i + 1}. {n}
                    </span>
                    <span className="text-muted">{c}×</span>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </>
      )}
      <p className="px-2 text-center text-[11px] text-[#a3aaa6]">
        Estadísticas orientativas calculadas en tu dispositivo con valores estimados.
      </p>
    </div>
  )
}
