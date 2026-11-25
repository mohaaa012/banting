import { Capacitor } from '@capacitor/core'
import { ChartColumn, ChefHat, Droplet, House, Plus, ShoppingBag, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AddFoodSheet } from './components/AddFoodSheet'
import { Confetti } from './components/Confetti'
import { Avatar, backStack, cx, IconButton, MEALS, Sheet } from './components/ui'
import type { MealType } from './data/types'
import { today } from './lib/dates'
import { getAll, put } from './lib/db'
import { LEGAL_VERSION } from './lib/settings'
import { celebrate } from './lib/motion'
import { useApp } from './lib/store'
import { Grocery } from './screens/Grocery'
import { Progress } from './screens/Progress'
import { Recipes } from './screens/Recipes'
import { SettingsScreen } from './screens/SettingsScreen'
import { Today } from './screens/Today'

type Tab = 'hoy' | 'recetas' | 'compra' | 'progreso' | 'ajustes'

const TABS: { id: Exclude<Tab, 'ajustes'>; label: string; icon: typeof House }[] = [
  { id: 'hoy', label: 'Hoy', icon: House },
  { id: 'recetas', label: 'Recetas', icon: ChefHat },
  { id: 'compra', label: 'Compra', icon: ShoppingBag },
  { id: 'progreso', label: 'Progreso', icon: ChartColumn },
]

const TITLES: Record<Tab, string> = {
  hoy: '',
  recetas: 'Recetas',
  compra: 'La compra',
  progreso: 'Progreso',
  ajustes: 'Perfil',
}

function greeting() {
  const h = new Date().getHours()
  return h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'
}

export default function App() {
  const { settings, updateSettings, toastMsg, session, toast } = useApp()
  const [tab, setTab] = useState<Tab>('hoy')
  const [legalDoc, setLegalDoc] = useState<string | null>(null)
  const [quick, setQuick] = useState(false)
  const [addMeal, setAddMeal] = useState<MealType | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  const tabRef = useRef(tab)
  useEffect(() => {
    tabRef.current = tab
  }, [tab])

  // Botón "atrás" de Android: cierra el modal abierto, vuelve a "Hoy" o sale de la app.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    let remove: (() => void) | undefined
    import('@capacitor/app').then(({ App: CapApp }) => {
      CapApp.addListener('backButton', () => {
        const top = backStack[backStack.length - 1]
        if (top) top()
        else if (tabRef.current !== 'hoy') setTab('hoy')
        else CapApp.exitApp()
      }).then((h) => (remove = () => h.remove()))
    })
    return () => remove?.()
  }, [])

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [tab])

  const legalOutdated = settings.legalVersionAccepted !== LEGAL_VERSION
  const first = session.givenName || session.name.split(' ')[0]

  const addWater = async () => {
    const d = today()
    const cur = (await getAll('water')).find((w) => w.date === d)?.ml ?? 0
    await put('water', { date: d, ml: cur + 250 })
    setQuick(false)
    toast('+250 ml de agua 💧')
    if (cur < settings.goals.waterMl && cur + 250 >= settings.goals.waterMl) celebrate('¡Agua del día completada! 💧')
  }

  return (
    <div className="mx-auto flex h-full max-w-md flex-col bg-canvas">
      <header className="safe-top shrink-0 bg-canvas/85 backdrop-blur-xl">
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          {tab === 'hoy' ? (
            <div>
              <p className="text-[13px] font-semibold text-muted">{greeting()}</p>
              <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">
                {first ? `Hola, ${first}` : 'Hola'} <span className="inline-block origin-[70%_70%]">👋</span>
              </h1>
            </div>
          ) : (
            <h1 className="text-[28px] leading-tight font-extrabold tracking-tight">{TITLES[tab]}</h1>
          )}
          {tab === 'ajustes' ? (
            <IconButton label="Cerrar perfil" onClick={() => setTab('hoy')} className="bg-white shadow-[var(--shadow-soft)]">
              <X size={22} />
            </IconButton>
          ) : (
            <button
              type="button"
              aria-label="Perfil y ajustes"
              onClick={() => {
                setLegalDoc(null)
                setTab('ajustes')
              }}
              className="rounded-full ring-4 ring-white shadow-[var(--shadow-soft)] transition active:scale-95"
            >
              <Avatar name={session.name} size={44} />
            </button>
          )}
        </div>
      </header>

      {legalOutdated && (
        <div className="mx-5 mb-2 flex items-center gap-3 rounded-2xl bg-[#fff6e0] px-4 py-3 text-[13px] text-[#7a5300]">
          <span className="flex-1">Hemos actualizado nuestros documentos legales.</span>
          <button
            type="button"
            className="font-bold underline"
            onClick={() => {
              setLegalDoc('privacidad')
              setTab('ajustes')
            }}
          >
            Ver
          </button>
          <button type="button" className="font-bold" onClick={() => updateSettings({ legalVersionAccepted: LEGAL_VERSION })}>
            Entendido
          </button>
        </div>
      )}

      <main ref={mainRef} className="no-scrollbar flex-1 overflow-y-auto px-5 pt-1 pb-32">
        <div key={tab} className="anim-screen">
          {tab === 'hoy' && <Today onOpenProgress={() => setTab('progreso')} />}
          {tab === 'recetas' && <Recipes />}
          {tab === 'compra' && <Grocery />}
          {tab === 'progreso' && <Progress />}
          {tab === 'ajustes' && <SettingsScreen key={legalDoc ?? 'settings'} initialDoc={legalDoc} />}
        </div>
      </main>

      {toastMsg && (
        <div className="pointer-events-none fixed inset-x-0 bottom-32 z-50 flex justify-center px-6" role="status" aria-live="polite">
          <div className="anim-pop rounded-full bg-ink px-5 py-3 text-center text-sm font-semibold text-white shadow-[var(--shadow-lift)]">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Barra de navegación flotante con botón central */}
      <nav className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30" aria-label="Navegación principal">
        <div className="pointer-events-auto mx-auto mb-4 flex max-w-[400px] items-center justify-between rounded-[30px] bg-white/90 px-2 py-2 shadow-[0_10px_40px_-10px_rgb(15_26_20/.35),0_0_0_1px_rgb(15_26_20/.04)] backdrop-blur-xl max-[420px]:mx-4">
          {TABS.slice(0, 2).map((t) => (
            <NavButton key={t.id} {...t} active={tab === t.id} onClick={() => setTab(t.id)} />
          ))}
          <button
            type="button"
            aria-label="Añadir"
            onClick={() => setQuick(true)}
            className="mx-1.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-[22px] bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-[0_10px_24px_-8px_rgb(15_138_91/.8)] transition active:scale-90"
          >
            <Plus size={28} strokeWidth={2.6} className={cx('transition-transform duration-300', quick && 'rotate-45')} />
          </button>
          {TABS.slice(2).map((t) => (
            <NavButton key={t.id} {...t} active={tab === t.id} onClick={() => setTab(t.id)} />
          ))}
        </div>
      </nav>

      <Sheet open={quick} onClose={() => setQuick(false)} title="¿Qué quieres añadir?">
        <div className="grid grid-cols-2 gap-3">
          {MEALS.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setQuick(false)
                setAddMeal(m.id)
              }}
              className="anim-pop flex items-center gap-3 rounded-[22px] p-4 text-left transition active:scale-[.97]"
              style={{ background: m.tint, animationDelay: `${60 + i * 45}ms` }}
            >
              <span className="text-3xl">{m.emoji}</span>
              <span className="text-[15px] font-extrabold">{m.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={addWater}
            className="anim-pop flex items-center gap-3 rounded-[22px] bg-[#e4f1ff] p-4 text-left transition active:scale-[.97]"
            style={{ animationDelay: '285ms' }}
          >
            <Droplet size={28} className="text-water" fill="currentColor" />
            <span className="text-[15px] font-extrabold">Vaso de agua</span>
          </button>
        </div>
      </Sheet>

      <AddFoodSheet open={addMeal !== null} onClose={() => setAddMeal(null)} date={today()} meal={addMeal ?? 'comida'} />
      <Confetti />
    </div>
  )
}

function NavButton({ label, icon: Icon, active, onClick }: { label: string; icon: typeof House; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-[10.5px] font-bold tracking-tight transition',
        active ? 'text-brand-700' : 'text-[#9aa29e]',
      )}
    >
      <Icon key={active ? 'on' : 'off'} size={22} strokeWidth={active ? 2.5 : 2} className={active ? 'anim-icon-pop' : undefined} />
      <span className="max-w-full truncate">{label}</span>
      <span className={cx('h-1 w-1 rounded-full transition', active ? 'bg-brand-600' : 'bg-transparent')} />
    </button>
  )
}
