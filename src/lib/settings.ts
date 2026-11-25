import type { Settings } from '../data/types'
import { sanitizeSettings } from './validate'

let KEY = 'banting.settings.v1'

/** Los ajustes también se guardan por cuenta. */
export function selectAccountSettings(accountKey: string): void {
  KEY = `banting.settings.v1.${accountKey}`
  memoryCopy = null
}

/** Versión vigente de los documentos legales. Al cambiarla, la app pide revisar las novedades. */
export const LEGAL_VERSION = '1.2'

/** Edad mínima de uso. Decisión pendiente de confirmar por el titular (ver Doc. 09). */
export const MIN_AGE = 16

/** Por debajo de este objetivo diario no se permite guardar (protección frente a objetivos extremos). */
export const MIN_KCAL = 1200
/** Por debajo de este objetivo se muestra un aviso para consultar a un profesional. */
export const LOW_KCAL_WARNING = 1500
export const MAX_KCAL = 5000

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  ageConfirmed: false,
  legalVersionAccepted: null,
  legalAcceptedAt: null,
  goals: { kcal: 2000, proteinPct: 20, carbsPct: 50, fatPct: 30, waterMl: 2000 },
  allergies: [],
  allergyNotes: '',
  allergyPromptDone: false,
  diet: 'omnivora',
  favorites: [],
}

let memoryCopy: string | null = null

export function loadSettings(): Settings {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    raw = memoryCopy
  }
  if (!raw) return structuredClone(DEFAULT_SETTINGS)
  try {
    // Lo guardado puede estar corrupto o manipulado: se valida campo a campo.
    return sanitizeSettings(JSON.parse(raw))
  } catch {
    return structuredClone(DEFAULT_SETTINGS)
  }
}

export function saveSettings(s: Settings): void {
  const raw = JSON.stringify(s)
  memoryCopy = raw
  try {
    localStorage.setItem(KEY, raw)
  } catch {
    /* almacenamiento no disponible: se mantiene en memoria */
  }
}

export function clearSettings(): void {
  memoryCopy = null
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* nada que borrar */
  }
}
