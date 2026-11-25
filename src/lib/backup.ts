import { Capacitor } from '@capacitor/core'
import type { DiaryEntry, Settings } from '../data/types'
import { clearAll, getAll, putMany, STORES, type StoreMap, type StoreName } from './db'
import {
  csvSafe,
  LIMITS,
  sanitizeSettings,
  validDiaryEntry,
  validFood,
  validGrocery,
  validList,
  validPlanItem,
  validWater,
  ValidationError,
} from './validate'

/**
 * Exportación e importación de datos (derecho de portabilidad, art. 20 RGPD).
 * El archivo se genera en el propio dispositivo. En Android se abre el menú "Compartir"
 * para que el usuario elija dónde guardarlo; la app no lo envía a ningún sitio por su cuenta.
 */

export interface BackupFile {
  app: 'BANTING'
  format: 1
  exportedAt: string
  settings: Settings
  data: { [K in StoreName]: StoreMap[K][] }
}

export async function buildBackup(settings: Settings): Promise<BackupFile> {
  const data = {} as BackupFile['data']
  for (const s of STORES) (data as Record<string, unknown>)[s] = await getAll(s)
  return { app: 'BANTING', format: 1, exportedAt: new Date().toISOString(), settings, data }
}

const CSV_HEADER = ['fecha', 'comida', 'alimento', 'gramos', 'raciones', 'kcal', 'proteina_g', 'hidratos_g', 'grasa_g', 'fibra_g']

function csvCell(v: string | number | undefined): string {
  const s = v === undefined ? '' : String(v)
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function diaryToCSV(entries: DiaryEntry[]): string {
  const rows = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
    .map((e) =>
      [
        e.date,
        e.meal,
        csvSafe(e.name),
        e.grams,
        e.servings,
        Math.round(e.kcal),
        e.protein.toFixed(1),
        e.carbs.toFixed(1),
        e.fat.toFixed(1),
        e.fiber.toFixed(1),
      ]
        .map(csvCell)
        .join(','),
    )
  return [CSV_HEADER.join(','), ...rows].join('\n')
}

export async function saveFile(filename: string, content: string, mime: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const { Share } = await import('@capacitor/share')
    const res = await Filesystem.writeFile({
      path: filename,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    })
    try {
      await Share.share({ title: filename, files: [res.uri] })
    } finally {
      // No dejamos copias de los datos en la caché de la app una vez compartidas.
      await Filesystem.deleteFile({ path: filename, directory: Directory.Cache }).catch(() => {})
    }
    return
  }
  // Demo publicada como artifact de Claude: las descargas pasan por la capacidad "downloads".
  const host = (window as unknown as { claude?: { use: (n: string) => Promise<unknown> } }).claude
  if (host?.use) {
    const dl = (await host.use('downloads')) as { save: (r: { filename: string; data: string }) => Promise<unknown> } | null
    if (dl) {
      await dl.save({ filename, data: content })
      return
    }
  }
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Lee y VALIDA una copia. Todo o nada: si un solo dato no es válido, no se importa nada.
 * Devuelve objetos reconstruidos campo a campo (nunca el JSON tal cual).
 */
/** Borra cualquier exportación que pudiera quedar en la caché de la app (Android). */
export async function clearExportCache(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try {
    const { Filesystem, Directory } = await import('@capacitor/filesystem')
    const { files } = await Filesystem.readdir({ path: '', directory: Directory.Cache })
    for (const f of files) {
      if (f.name.startsWith('banting-')) await Filesystem.deleteFile({ path: f.name, directory: Directory.Cache }).catch(() => {})
    }
  } catch {
    /* nada que limpiar */
  }
}

export function parseBackup(text: string): BackupFile {
  if (text.length > LIMITS.importBytes) throw new ValidationError('El archivo es demasiado grande (máximo 5 MB).')
  let obj: unknown
  try {
    obj = JSON.parse(text)
  } catch {
    throw new ValidationError('El archivo no es un JSON válido.')
  }
  const b = obj as Record<string, unknown> | null
  if (!b || typeof b !== 'object' || Array.isArray(b) || b.app !== 'BANTING' || b.format !== 1) {
    throw new ValidationError('El archivo no es una copia de BANTING.')
  }
  const d = b.data
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new ValidationError('La copia no contiene datos.')
  const raw = d as Record<string, unknown>
  const exportedAt = typeof b.exportedAt === 'string' && !Number.isNaN(Date.parse(b.exportedAt)) ? b.exportedAt : new Date(0).toISOString()
  return {
    app: 'BANTING',
    format: 1,
    exportedAt,
    settings: sanitizeSettings(b.settings),
    data: {
      diary: validList(raw.diary, LIMITS.diary, validDiaryEntry, 'diario'),
      customFoods: validList(raw.customFoods, LIMITS.customFoods, validFood, 'alimentos propios'),
      water: validList(raw.water, LIMITS.water, validWater, 'agua'),
      plan: validList(raw.plan, LIMITS.plan, validPlanItem, 'plan'),
      grocery: validList(raw.grocery, LIMITS.grocery, validGrocery, 'compra'),
    },
  }
}

/** Sustituye todos los datos locales por los de la copia. */
export async function restoreBackup(b: BackupFile): Promise<Settings> {
  await clearAll()
  for (const s of STORES) {
    const arr = (b.data as Record<string, unknown[]>)[s] ?? []
    if (arr.length) await putMany(s, arr as StoreMap[typeof s][])
  }
  return sanitizeSettings(b.settings)
}
