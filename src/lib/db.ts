import { deleteDB, openDB, type IDBPDatabase } from 'idb'
import type { DiaryEntry, Food, GroceryItem, PlanItem } from '../data/types'

/**
 * Almacenamiento local de BANTING (IndexedDB).
 * Nada de lo que se guarda aquí sale del dispositivo.
 * Si IndexedDB no está disponible (algunos navegadores en modo privado), se usa memoria
 * y la app avisa de que los datos no se conservarán al cerrar.
 */

export interface WaterDay {
  date: string
  ml: number
}

export interface StoreMap {
  diary: DiaryEntry
  customFoods: Food
  water: WaterDay
  plan: PlanItem
  grocery: GroceryItem
}
export type StoreName = keyof StoreMap

let DB_NAME = 'banting'
const DB_VERSION = 1
const KEY: Record<StoreName, string> = {
  diary: 'id',
  customFoods: 'id',
  water: 'date',
  plan: 'id',
  grocery: 'id',
}
export const STORES = Object.keys(KEY) as StoreName[]

let dbPromise: Promise<IDBPDatabase | null> | null = null

/** Cada cuenta tiene su propia base de datos en el dispositivo. */
export function selectAccountDb(accountKey: string): void {
  const name = `banting-${accountKey}`
  if (name === DB_NAME && dbPromise) return
  dbPromise?.then((d) => d?.close())
  DB_NAME = name
  dbPromise = null
  persistent = true
  for (const s of STORES) memory[s].clear()
}

/** Elimina por completo la base de datos de la cuenta activa. */
export async function deleteAccountDb(): Promise<void> {
  const d = await dbPromise
  d?.close()
  dbPromise = null
  for (const s of STORES) memory[s].clear()
  try {
    await deleteDB(DB_NAME)
  } catch {
    /* no había base de datos persistente */
  }
}
const memory: Record<StoreName, Map<string, unknown>> = {
  diary: new Map(),
  customFoods: new Map(),
  water: new Map(),
  plan: new Map(),
  grocery: new Map(),
}
export let persistent = true

function db(): Promise<IDBPDatabase | null> {
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        if (typeof indexedDB === 'undefined') throw new Error('sin IndexedDB')
        return await openDB(DB_NAME, DB_VERSION, {
          upgrade(d) {
            for (const s of STORES) {
              if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: KEY[s] })
            }
          },
        })
      } catch {
        persistent = false
        return null
      }
    })()
  }
  return dbPromise
}

const listeners = new Set<(s: StoreName) => void>()
export function subscribe(fn: (s: StoreName) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function emit(s: StoreName) {
  listeners.forEach((fn) => fn(s))
}

export async function getAll<S extends StoreName>(store: S): Promise<StoreMap[S][]> {
  const d = await db()
  if (!d) return [...memory[store].values()] as StoreMap[S][]
  return (await d.getAll(store)) as StoreMap[S][]
}

export async function put<S extends StoreName>(store: S, value: StoreMap[S]): Promise<void> {
  const d = await db()
  const key = (value as unknown as Record<string, string>)[KEY[store]]
  if (!d) memory[store].set(key, value)
  else await d.put(store, value)
  emit(store)
}

export async function putMany<S extends StoreName>(store: S, values: StoreMap[S][]): Promise<void> {
  const d = await db()
  if (!d) values.forEach((v) => memory[store].set((v as unknown as Record<string, string>)[KEY[store]], v))
  else {
    const tx = d.transaction(store, 'readwrite')
    await Promise.all([...values.map((v) => tx.store.put(v)), tx.done])
  }
  emit(store)
}

export async function remove(store: StoreName, key: string): Promise<void> {
  const d = await db()
  if (!d) memory[store].delete(key)
  else await d.delete(store, key)
  emit(store)
}

export async function clearStore(store: StoreName): Promise<void> {
  const d = await db()
  if (!d) memory[store].clear()
  else await d.clear(store)
  emit(store)
}

export async function clearAll(): Promise<void> {
  for (const s of STORES) await clearStore(s)
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}
