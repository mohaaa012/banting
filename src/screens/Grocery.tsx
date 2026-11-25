import { Check, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Button, Card, cx, Empty, fmt, IconButton, inputCls } from '../components/ui'
import { clearStore, put, putMany, remove, uid } from '../lib/db'
import { useApp, useCollection } from '../lib/store'
import { celebrate } from '../lib/motion'

export function Grocery() {
  const { toast } = useApp()
  const items = useCollection('grocery')
  const [name, setName] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const groups = useMemo(() => {
    const pending = items.filter((i) => !i.checked)
    const map = new Map<string, typeof items>()
    for (const i of [...pending].sort((a, b) => a.name.localeCompare(b.name))) {
      const k = i.category || 'Otros'
      map.set(k, [...(map.get(k) ?? []), i])
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [items])
  const done = items.filter((i) => i.checked).sort((a, b) => a.name.localeCompare(b.name))

  const add = async (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    await put('grocery', { id: uid(), name: n, category: 'Otros', checked: false, createdAt: Date.now() })
    setName('')
  }

  const toggle = (id: string) => {
    const it = items.find((i) => i.id === id)
    if (!it) return
    put('grocery', { ...it, checked: !it.checked })
    const pendingAfter = items.filter((i) => !i.checked && i.id !== id).length
    if (!it.checked && pendingAfter === 0 && items.length > 1) celebrate('🛒 ¡Compra completada!')
  }

  return (
    <div className="space-y-3">
      <form onSubmit={add} className="flex gap-2">
        <input
          className={cx(inputCls, 'bg-white shadow-[var(--shadow-soft)]')}
          placeholder="Añadir producto…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Nombre del producto"
        />
        <Button type="submit" aria-label="Añadir producto" disabled={!name.trim()} className="w-12 px-0">
          <Plus size={18} />
        </Button>
      </form>

      {items.length === 0 && (
        <Empty
          icon="🛒"
          title="Tu lista está vacía"
          text="Añade productos a mano o genera la lista desde tu plan semanal o desde una receta."
        />
      )}

      {groups.map(([cat, list]) => (
        <Card key={cat} className="p-0">
          <h3 className="px-5 pt-4 pb-1 text-[13px] font-extrabold text-muted">{cat}</h3>
          <ul>
            {list.map((i) => (
              <li key={i.id} className="anim-rise flex items-center gap-3 px-5 py-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={false}
                  aria-label={`Marcar ${i.name}`}
                  onClick={() => toggle(i.id)}
                  className="h-6 w-6 shrink-0 rounded-lg border-2 border-[#c9cfcb] transition active:scale-90"
                />
                <span className="flex-1 text-[15px] font-semibold">{i.name}</span>
                {i.grams ? <span className="tabular rounded-full bg-[#f2f3ef] px-2 py-0.5 text-xs font-bold text-muted">{fmt(i.grams)} g</span> : null}
                <IconButton label={`Eliminar ${i.name}`} className="h-8 w-8 text-[#c9cfcb]" onClick={() => remove('grocery', i.id)}>
                  <Trash2 size={15} />
                </IconButton>
              </li>
            ))}
          </ul>
        </Card>
      ))}

      {done.length > 0 && (
        <Card className="p-0">
          <div className="flex items-center justify-between px-4 pt-3 pb-1">
            <h3 className="text-[13px] font-extrabold text-muted">En el carro ({done.length})</h3>
            <button
              type="button"
              className="text-xs font-semibold text-brand-700"
              onClick={async () => {
                for (const d of done) await remove('grocery', d.id)
                toast('Productos comprados eliminados')
              }}
            >
              Borrar comprados
            </button>
          </div>
          <ul>
            {done.map((i) => (
              <li key={i.id} className="flex items-center gap-3 px-5 py-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked
                  aria-label={`Desmarcar ${i.name}`}
                  onClick={() => toggle(i.id)}
                  className="anim-pop flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white"
                >
                  <Check size={15} />
                </button>
                <span className="flex-1 text-[15px] text-[#a3aaa6] line-through">{i.name}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {items.length > 0 && (
        <div className="flex justify-center gap-2 pt-2">
          {confirmClear ? (
            <>
              <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                Cancelar
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  await clearStore('grocery')
                  setConfirmClear(false)
                  toast('Lista vaciada')
                }}
              >
                Sí, vaciar la lista
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => putMany('grocery', items.map((i) => ({ ...i, checked: false })))}>
                Desmarcar todo
              </Button>
              <Button variant="ghost" className="text-[#c4232b]" onClick={() => setConfirmClear(true)}>
                Vaciar lista
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
