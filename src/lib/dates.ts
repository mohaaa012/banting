/** Fechas locales en formato YYYY-MM-DD (sin zonas horarias de por medio). */
export function toKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function today(): string {
  return toKey(new Date())
}

export function addDays(key: string, n: number): string {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** Lunes de la semana de la fecha dada. */
export function weekStart(key: string): string {
  const d = fromKey(key)
  const dow = (d.getDay() + 6) % 7 // lunes = 0
  d.setDate(d.getDate() - dow)
  return toKey(d)
}

export function weekDays(startKey: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(startKey, i))
}

export function lastNDays(n: number, end = today()): string[] {
  return Array.from({ length: n }, (_, i) => addDays(end, i - n + 1))
}

const WEEKDAY = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const WEEKDAY_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MONTH = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function shortWeekday(key: string): string {
  return WEEKDAY[fromKey(key).getDay()]
}

export function prettyDate(key: string): string {
  if (key === today()) return 'Hoy'
  if (key === addDays(today(), -1)) return 'Ayer'
  if (key === addDays(today(), 1)) return 'Mañana'
  const d = fromKey(key)
  return `${WEEKDAY_LONG[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]}`
}

export function dayMonth(key: string): string {
  const d = fromKey(key)
  return `${d.getDate()} ${MONTH[d.getMonth()]}`
}
