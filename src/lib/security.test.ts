import { describe, expect, it } from 'vitest'
import type { DiaryEntry } from '../data/types'
import { diaryToCSV, parseBackup } from './backup'
import { renderLegal } from '../screens/Legal'
import { csvSafe, LIMITS, sanitizeSettings, validFood, ValidationError } from './validate'

const good = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    app: 'BANTING',
    format: 1,
    exportedAt: '2026-11-25T10:00:00.000Z',
    settings: { goals: { kcal: 2100, proteinPct: 25, carbsPct: 45, fatPct: 30, waterMl: 2500 }, allergies: ['gluten'], diet: 'vegana' },
    data: {
      diary: [
        { id: 'a1', date: '2026-11-25', meal: 'comida', name: 'Arroz', grams: 150, source: 'food', refId: 'arroz_cocido', allergens: [], createdAt: 1, kcal: 195, protein: 4, carbs: 42, fat: 0.5, fiber: 0.6 },
      ],
      ...over,
    },
  })

describe('importación de copias (archivo no confiable)', () => {
  it('acepta una copia válida y reconstruye los objetos', () => {
    const b = parseBackup(good())
    expect(b.data.diary).toHaveLength(1)
    expect(b.settings.goals.kcal).toBe(2100)
    expect(b.settings.diet).toBe('vegana')
  })
  it('rechaza archivos de más de 5 MB', () => {
    expect(() => parseBackup('x'.repeat(LIMITS.importBytes + 1))).toThrow(/demasiado grande/)
  })
  it('rechaza JSON roto o de otra app', () => {
    expect(() => parseBackup('{')).toThrow(ValidationError)
    expect(() => parseBackup('{"app":"OTRA","format":1,"data":{}}')).toThrow(/no es una copia/)
    expect(() => parseBackup('[]')).toThrow(ValidationError)
  })
  it('todo o nada: un registro malo invalida el archivo entero', () => {
    const bad = good({ diary: [{ id: 'x', date: '2026-13-40', meal: 'comida', name: 'x', source: 'food', refId: 'x', allergens: [], createdAt: 1, kcal: 1, protein: 0, carbs: 0, fat: 0, fiber: 0 }] })
    expect(() => parseBackup(bad)).toThrow(/fecha/)
  })
  it('rechaza números imposibles, negativos o no numéricos', () => {
    const entry = (kcal: unknown) => good({ diary: [{ id: 'x', date: '2026-11-25', meal: 'cena', name: 'x', source: 'food', refId: 'x', allergens: [], createdAt: 1, kcal, protein: 0, carbs: 0, fat: 0, fiber: 0 }] })
    expect(() => parseBackup(entry(-5))).toThrow()
    expect(() => parseBackup(entry(1e12))).toThrow()
    expect(() => parseBackup(entry('100'))).toThrow()
  })
  it('rechaza valores fuera de la lista (comida, origen, alérgeno)', () => {
    const e = (o: Record<string, unknown>) => good({ diary: [{ id: 'x', date: '2026-11-25', meal: 'cena', name: 'x', source: 'food', refId: 'x', allergens: [], createdAt: 1, kcal: 1, protein: 0, carbs: 0, fat: 0, fiber: 0, ...o }] })
    expect(() => parseBackup(e({ meal: 'brunch' }))).toThrow()
    expect(() => parseBackup(e({ source: 'server' }))).toThrow()
    expect(() => parseBackup(e({ allergens: ['veneno'] }))).toThrow()
    expect(() => parseBackup(e({ id: '../../etc/passwd' }))).toThrow(/identificador/)
  })
  it('rechaza textos enormes y secciones gigantes', () => {
    const long = good({ grocery: [{ id: 'g', name: 'a'.repeat(500), category: 'Otros', checked: false, createdAt: 1 }] })
    expect(() => parseBackup(long)).toThrow(/largo/)
    const many = good({ grocery: Array.from({ length: LIMITS.grocery + 1 }, (_, i) => ({ id: `g${i}`, name: 'x', category: 'Otros', checked: false, createdAt: 1 })) })
    expect(() => parseBackup(many)).toThrow(/demasiados/)
  })
  it('descarta campos desconocidos y __proto__ (sin contaminación de prototipos)', () => {
    const txt = good({ diary: [JSON.parse('{"__proto__":{"admin":true},"id":"p","date":"2026-11-25","meal":"cena","name":"x","source":"food","refId":"x","allergens":[],"createdAt":1,"kcal":1,"protein":0,"carbs":0,"fat":0,"fiber":0,"extra":"<script>"}')] })
    const b = parseBackup(txt)
    const e = b.data.diary[0] as unknown as Record<string, unknown>
    expect(e.extra).toBeUndefined()
    expect(Object.keys(e)).not.toContain('__proto__')
    expect(({} as Record<string, unknown>).admin).toBeUndefined()
  })
  it('limpia caracteres de control y de inversión de texto (bidi) en nombres', () => {
    const b = parseBackup(good({ grocery: [{ id: 'g', name: 'Pan‮gnp.exe\u0000', category: 'Otros', checked: false, createdAt: 1 }] }))
    expect(b.data.grocery[0].name).toBe('Pangnp.exe')
  })
  it('los ajustes manipulados no saltan los límites de seguridad', () => {
    const s = sanitizeSettings({ goals: { kcal: 300, proteinPct: 90, carbsPct: 5, fatPct: 5, waterMl: 99999 }, allergies: ['gluten', 'x'], diet: 'carnivora', favorites: ['ok', '<img>'] })
    expect(s.goals.kcal).toBe(2000) // 300 kcal no se acepta: vuelve al valor por defecto
    expect(s.goals.waterMl).toBe(2000)
    expect(s.goals.proteinPct + s.goals.carbsPct + s.goals.fatPct).toBe(100)
    expect(s.allergies).toEqual([]) // lista con un valor inválido → se descarta
    expect(s.diet).toBe('omnivora')
    expect(s.favorites).toEqual(['ok'])
    expect(sanitizeSettings('basura').goals.kcal).toBe(2000)
  })
})

describe('formularios', () => {
  const base = { id: 'custom-1', name: 'Yogur', kcal: 60, protein: 4, carbs: 5, fat: 3, fiber: 0, allergens: ['lacteos'] }
  it('alimento propio válido', () => {
    expect(validFood(base).name).toBe('Yogur')
  })
  it('rechaza valores físicamente imposibles', () => {
    expect(() => validFood({ ...base, kcal: 5000 })).toThrow()
    expect(() => validFood({ ...base, protein: 60, carbs: 30, fat: 30 })).toThrow(/más de 100 g/)
    expect(() => validFood({ ...base, fat: -1 })).toThrow()
  })
})

describe('exportación CSV', () => {
  it('neutraliza fórmulas (inyección CSV)', () => {
    expect(csvSafe('=HYPERLINK("http://x","clic")')).toBe('\'=HYPERLINK("http://x","clic")')
    expect(csvSafe('+1')).toBe("'+1")
    expect(csvSafe('@SUM(A1)')).toBe("'@SUM(A1)")
    expect(csvSafe('Arroz')).toBe('Arroz')
    const e: DiaryEntry = { id: '1', date: '2026-11-25', meal: 'cena', name: '=1+1', grams: 1, source: 'food', refId: 'x', allergens: [], createdAt: 1, kcal: 1, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    expect(diaryToCSV([e]).split('\n')[1]).toContain("'=1+1")
  })
})

describe('textos legales (Markdown)', () => {
  it('el HTML en bruto se muestra como texto, nunca se ejecuta', () => {
    const html = renderLegal('Hola <img src=x onerror=alert(1)> <script>alert(1)</script>')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<script')
    expect(html).toContain('&lt;script&gt;')
  })
  it('solo enlaces https/mailto; javascript: se elimina', () => {
    expect(renderLegal('[ok](https://aepd.es)')).toContain('href="https://aepd.es"')
    expect(renderLegal('[mal](javascript:alert(1))')).not.toContain('href')
  })
})
