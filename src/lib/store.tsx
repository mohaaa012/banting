import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { FOODS } from '../data/foods'
import type { Food, Settings } from '../data/types'
import type { Session } from './auth'
import { getAll, subscribe, type StoreMap, type StoreName } from './db'
import { loadSettings, saveSettings } from './settings'

/** Lee una colección de IndexedDB y se refresca sola cuando cambia. */
export function useCollection<S extends StoreName>(store: S): StoreMap[S][] {
  const [items, setItems] = useState<StoreMap[S][]>([])
  useEffect(() => {
    let alive = true
    const load = () =>
      getAll(store).then((v) => {
        if (alive) setItems(v)
      })
    load()
    const off = subscribe((s) => {
      if (s === store) load()
    })
    return () => {
      alive = false
      off()
    }
  }, [store])
  return items
}

interface AppCtx {
  session: Session
  signOut: () => void
  deleteAccount: () => void
  settings: Settings
  updateSettings: (patch: Partial<Settings> | ((s: Settings) => Settings)) => void
  resetSettings: (s: Settings, opts?: { persist?: boolean }) => void
  allFoods: Food[]
  lookup: (id: string) => Food | undefined
  toast: (msg: string) => void
  toastMsg: string | null
}

const Ctx = createContext<AppCtx | null>(null)

export function AppProvider({
  children,
  session,
  signOut,
  deleteAccount,
}: {
  children: ReactNode
  session: Session
  signOut: () => void
  deleteAccount: () => void
}) {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const custom = useCollection('customFoods')

  const updateSettings = useCallback((patch: Partial<Settings> | ((s: Settings) => Settings)) => {
    setSettings((prev) => {
      const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const resetSettings = useCallback((s: Settings, opts?: { persist?: boolean }) => {
    if (opts?.persist !== false) saveSettings(s)
    setSettings(s)
  }, [])

  const allFoods = useMemo(() => [...FOODS, ...custom], [custom])
  const index = useMemo(() => new Map(allFoods.map((f) => [f.id, f])), [allFoods])
  const lookup = useCallback((id: string) => index.get(id), [index])

  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => setToastMsg((m) => (m === msg ? null : m)), 2600)
  }, [])

  const value = useMemo(
    () => ({ session, signOut, deleteAccount, settings, updateSettings, resetSettings, allFoods, lookup, toast, toastMsg }),
    [session, signOut, deleteAccount, settings, updateSettings, resetSettings, allFoods, lookup, toast, toastMsg],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp fuera de AppProvider')
  return c
}
