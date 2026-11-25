import { ChevronRight, Download, FileJson, Lock, LogOut, Mail, Trash2, TriangleAlert, Upload, UserX } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { ALLERGENS } from '../data/allergens'
import type { Diet } from '../data/types'
import { Avatar, Button, Card, cx, Field, inputCls, Segmented } from '../components/ui'
import { ACCOUNT_DELETION_URL, APP_VERSION, CONTACT_EMAIL } from '../config'
import { buildBackup, diaryToCSV, parseBackup, restoreBackup, saveFile, type BackupFile } from '../lib/backup'
import { today } from '../lib/dates'
import { clearStore, getAll, persistent, STORES } from '../lib/db'
import { LOW_KCAL_WARNING, MAX_KCAL, MIN_KCAL } from '../lib/settings'
import { LIMITS } from '../lib/validate'
import { useApp } from '../lib/store'
import { LegalDocView, LegalList } from './Legal'

const num = (s: string) => Number(s.replace(',', '.'))

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h2 className="px-1 text-[13px] font-extrabold text-muted">{title}</h2>
      {children}
    </section>
  )
}

function Row({ icon, label, onClick, danger }: { icon: ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx('flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-[#f2f3ef]', danger && 'text-[#c4232b]')}
    >
      <span className={cx('flex h-9 w-9 items-center justify-center rounded-xl', danger ? 'bg-[#fff0f1]' : 'bg-[#f2f3ef] text-muted')}>{icon}</span>
      <span className="flex-1 text-[15px] font-semibold">{label}</span>
      <ChevronRight size={18} className="text-[#b8beba]" />
    </button>
  )
}

export function SettingsScreen({ initialDoc }: { initialDoc?: string | null }) {
  const { settings, updateSettings, resetSettings, toast, session, signOut, deleteAccount } = useApp()
  const [doc, setDoc] = useState<string | null>(initialDoc ?? null)
  const g = settings.goals
  const [draft, setDraft] = useState({
    kcal: String(g.kcal),
    p: String(g.proteinPct),
    c: String(g.carbsPct),
    f: String(g.fatPct),
    water: String(g.waterMl),
  })
  const [confirm, setConfirm] = useState<null | 'records' | 'account'>(null)
  const [pendingImport, setPendingImport] = useState<BackupFile | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  if (doc) return <LegalDocView id={doc} onBack={() => setDoc(null)} />

  const kcal = num(draft.kcal)
  const pctSum = num(draft.p) + num(draft.c) + num(draft.f)
  const kcalErr = !Number.isFinite(kcal) || kcal < MIN_KCAL || kcal > MAX_KCAL
  const pctErr = Math.round(pctSum) !== 100 || [draft.p, draft.c, draft.f].some((x) => num(x) < 5 || num(x) > 80)
  const waterErr = !(num(draft.water) >= 500 && num(draft.water) <= 6000)
  const dirty =
    num(draft.kcal) !== g.kcal ||
    num(draft.p) !== g.proteinPct ||
    num(draft.c) !== g.carbsPct ||
    num(draft.f) !== g.fatPct ||
    num(draft.water) !== g.waterMl

  const saveGoals = () => {
    updateSettings({
      goals: {
        kcal: Math.round(kcal),
        proteinPct: num(draft.p),
        carbsPct: num(draft.c),
        fatPct: num(draft.f),
        waterMl: Math.round(num(draft.water)),
      },
    })
    toast('Objetivos guardados')
  }

  const exportWith = async (make: () => Promise<[string, string, string]>, okMsg: string) => {
    try {
      const [name, content, mime] = await make()
      await saveFile(name, content, mime)
      toast(okMsg)
    } catch (err) {
      const code = (err as { code?: string }).code
      toast(code === 'declined' ? 'Exportación cancelada' : 'No se pudo exportar en este dispositivo')
    }
  }
  const exportJSON = () =>
    exportWith(async () => {
      const b = await buildBackup(settings)
      return [`banting-copia-${today()}.json`, JSON.stringify(b, null, 2), 'application/json']
    }, 'Copia exportada')
  const exportCSV = () =>
    exportWith(async () => [`banting-diario-${today()}.csv`, diaryToCSV(await getAll('diary')), 'text/csv'], 'Diario exportado')

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    // Antes de leerlo: solo .json y como máximo 5 MB.
    if (!/\.json$/i.test(file.name) || (file.type && !/json/i.test(file.type))) {
      toast('Solo se pueden importar copias .json de BANTING')
      return
    }
    if (file.size > LIMITS.importBytes) {
      toast('El archivo es demasiado grande (máximo 5 MB)')
      return
    }
    try {
      setPendingImport(parseBackup(await file.text()))
    } catch (err) {
      toast((err as Error).message)
    }
  }
  const confirmImport = async () => {
    if (!pendingImport) return
    const s = await restoreBackup(pendingImport)
    resetSettings({
      ...s,
      onboarded: true,
      ageConfirmed: settings.ageConfirmed,
      legalVersionAccepted: settings.legalVersionAccepted,
      legalAcceptedAt: settings.legalAcceptedAt,
    })
    setPendingImport(null)
    toast('Datos importados')
  }
  const deleteRecords = async () => {
    for (const s of STORES) await clearStore(s)
    updateSettings({ favorites: [] })
    setConfirm(null)
    toast('Registros borrados')
  }

  return (
    <div className="space-y-7">
      {/* Tarjeta de cuenta */}
      <Card className="flex items-center gap-4">
        <Avatar name={session.name} size={60} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-extrabold">{session.name}</p>
          <p className="truncate text-[13px] font-medium text-muted">
            {session.demo ? 'Modo demostración · sin cuenta' : session.email}
          </p>
          {!session.demo && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#f2f3ef] px-2 py-0.5 text-[11px] font-bold text-muted">
              Cuenta de Google
            </p>
          )}
        </div>
      </Card>

      <Section title="Objetivos diarios">
        <Card className="space-y-4">
          <Field
            label="Energía (kcal/día)"
            hint={
              kcalErr ? (
                <span className="text-[#c4232b]">
                  Introduce un valor entre {MIN_KCAL} y {MAX_KCAL} kcal.
                </span>
              ) : kcal < LOW_KCAL_WARNING ? (
                <span className="text-[#9a6200]">
                  Es un objetivo bajo. Si quieres perder peso o tienes alguna condición de salud, consúltalo con un
                  médico o dietista-nutricionista.
                </span>
              ) : (
                'La referencia general para un adulto es de unas 2.000 kcal. Tus necesidades pueden ser distintas.'
              )
            }
          >
            <input className={inputCls} inputMode="numeric" value={draft.kcal} onChange={(e) => setDraft({ ...draft, kcal: e.target.value })} />
          </Field>
          <div>
            <span className="mb-1.5 block text-[13px] font-bold text-muted">Reparto de macronutrientes (% de la energía)</span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['p', 'Proteína', 'text-protein'],
                  ['c', 'Hidratos', 'text-carbs'],
                  ['f', 'Grasa', 'text-fat'],
                ] as const
              ).map(([k, l, c]) => (
                <label key={k} className="block">
                  <span className={cx('mb-1 block text-[12px] font-extrabold', c)}>{l} %</span>
                  <input
                    className={inputCls}
                    inputMode="numeric"
                    value={draft[k]}
                    onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                    aria-label={`${l} en porcentaje`}
                  />
                </label>
              ))}
            </div>
            <p className={cx('mt-1.5 text-xs font-medium', pctErr ? 'text-[#c4232b]' : 'text-muted')}>
              Suma: {Math.round(pctSum)}% {pctErr && '— debe sumar 100% (cada uno entre 5 y 80%).'}
            </p>
          </div>
          <Field label="Agua (ml/día)" hint={waterErr ? <span className="text-[#c4232b]">Entre 500 y 6.000 ml.</span> : undefined}>
            <input className={inputCls} inputMode="numeric" value={draft.water} onChange={(e) => setDraft({ ...draft, water: e.target.value })} />
          </Field>
          <Button className="w-full" disabled={!dirty || kcalErr || pctErr || waterErr} onClick={saveGoals}>
            Guardar objetivos
          </Button>
        </Card>
      </Section>

      <Section title="Alergias e intolerancias">
        <Card className="space-y-4">
          <p className="text-[13px] leading-relaxed text-muted">
            Te avisaremos en alimentos y recetas. Es un dato de salud: se guarda solo en este dispositivo y nunca se envía
            a ningún sitio.
          </p>
          <div className="flex flex-wrap gap-2">
            {ALLERGENS.map((a) => {
              const on = settings.allergies.includes(a.id)
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    updateSettings((s) => ({
                      ...s,
                      allergies: on ? s.allergies.filter((x) => x !== a.id) : [...s.allergies, a.id],
                    }))
                  }
                  className={cx(
                    'rounded-full px-3.5 py-2 text-[13px] font-bold transition active:scale-95',
                    on ? 'bg-[#e5484d] text-white' : 'bg-[#f2f3ef] text-muted',
                  )}
                >
                  {a.emoji} {a.label}
                </button>
              )
            })}
          </div>
          <Field label="Notas (opcional)">
            <textarea
              className={cx(inputCls, 'min-h-20 py-3')}
              value={settings.allergyNotes}
              maxLength={300}
              onChange={(e) => updateSettings({ allergyNotes: e.target.value })}
              placeholder="Ej.: intolerancia a la fructosa"
            />
          </Field>
          <p className="text-[11px] text-[#a3aaa6]">
            Los avisos son orientativos y se basan en ingredientes genéricos. No sustituyen la lectura de la etiqueta.
          </p>
        </Card>
      </Section>

      <Section title="Tipo de dieta">
        <Segmented<Diet>
          options={[
            { id: 'omnivora', label: 'Sin restricción' },
            { id: 'vegetariana', label: 'Vegetariana' },
            { id: 'vegana', label: 'Vegana' },
          ]}
          value={settings.diet}
          onChange={(d) => updateSettings({ diet: d })}
        />
      </Section>

      <Section title="Tus datos">
        <Card className="space-y-3">
          <div className="flex gap-3 rounded-2xl bg-brand-50 p-4 text-[13px] leading-relaxed text-brand-900">
            <Lock size={18} className="mt-0.5 shrink-0" />
            <p>
              Todo lo que registras se guarda <strong>solo en este dispositivo</strong>, separado por cuenta. BANTING no
              tiene servidores, no usa analítica ni publicidad y no puede ver tus datos.
            </p>
          </div>
          {!persistent && (
            <div className="flex gap-2 rounded-2xl bg-[#fff6e0] p-3 text-xs text-[#7a5300]">
              <TriangleAlert size={16} className="shrink-0" />
              <p>Este navegador no permite guardar datos de forma permanente. Exporta una copia antes de cerrar.</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={exportJSON}>
              <FileJson size={18} /> Copia completa
            </Button>
            <Button variant="secondary" onClick={exportCSV}>
              <Download size={18} /> Diario (CSV)
            </Button>
          </div>
          <Button variant="ghost" className="w-full" onClick={() => fileRef.current?.click()}>
            <Upload size={18} /> Importar una copia
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
          {pendingImport && (
            <div className="space-y-3 rounded-2xl bg-[#fff6e0] p-4 text-sm text-[#7a5300]">
              <p>
                Copia del {new Date(pendingImport.exportedAt).toLocaleDateString('es-ES')} con{' '}
                {pendingImport.data.diary?.length ?? 0} registros. <strong>Sustituirá tus datos actuales.</strong>
              </p>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setPendingImport(null)}>
                  Cancelar
                </Button>
                <Button className="flex-1" onClick={confirmImport}>
                  Importar
                </Button>
              </div>
            </div>
          )}
        </Card>
      </Section>

      <Section title="Información legal">
        <LegalList onOpen={setDoc} />
      </Section>

      <Section title="Contacto">
        <Card className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2f3ef] text-muted">
            <Mail size={17} />
          </span>
          <div className="min-w-0 flex-1">
            {CONTACT_EMAIL ? (
              <p className="truncate text-[15px] font-bold text-brand-700">{CONTACT_EMAIL}</p>
            ) : (
              <p className="text-[15px] font-bold text-[#9a6200]">[PENDIENTE: email de contacto]</p>
            )}
            <p className="text-xs text-muted">Dudas, reclamaciones o solicitudes sobre tus datos.</p>
          </div>
        </Card>
      </Section>

      <Section title="Cuenta">
        <Card className="p-2">
          <Row icon={<LogOut size={17} />} label="Cerrar sesión" onClick={signOut} />
          <Row icon={<Trash2 size={17} />} label="Borrar mis registros" onClick={() => setConfirm('records')} danger />
          <Row icon={<UserX size={17} />} label="Eliminar mi cuenta y mis datos" onClick={() => setConfirm('account')} danger />
        </Card>
        <p className="px-1 text-[11px] leading-relaxed text-[#a3aaa6]">
          Al cerrar sesión tus datos siguen guardados en este móvil para cuando vuelvas. Si tienes activada la copia de
          seguridad de Google, BANTING está configurada para no incluir sus datos en ella.
          {ACCOUNT_DELETION_URL && ` También puedes solicitar la eliminación en ${ACCOUNT_DELETION_URL}.`}
        </p>
        {confirm && (
          <div className="space-y-3 rounded-[24px] bg-[#fff0f1] p-4 text-sm text-[#7d1016]">
            <p>
              {confirm === 'records' ? (
                <>
                  Se borrarán tu diario, agua, plan, lista de la compra y alimentos propios de esta cuenta. Tu cuenta y tus
                  ajustes se mantienen. <strong>No se puede deshacer.</strong>
                </>
              ) : (
                <>
                  Se eliminarán <strong>todos los datos de esta cuenta</strong> en este dispositivo (registros, alergias,
                  ajustes y perfil) y se cerrará la sesión. <strong>No se puede deshacer.</strong> Para retirar también el
                  acceso de BANTING a tu cuenta de Google, ve a myaccount.google.com → Seguridad → Conexiones con terceros.
                </>
              )}
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setConfirm(null)}>
                Cancelar
              </Button>
              <Button variant="danger" className="flex-1" onClick={confirm === 'records' ? deleteRecords : deleteAccount}>
                {confirm === 'records' ? 'Sí, borrar registros' : 'Sí, eliminar cuenta'}
              </Button>
            </div>
          </div>
        )}
      </Section>

      <p className="text-center text-xs font-semibold text-[#a3aaa6]">BANTING {APP_VERSION} · Gratuita · Sin anuncios</p>
    </div>
  )
}
