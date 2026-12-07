'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/browser'
import { Btn, Card, Field } from './ui'

const show = (v) => v == null ? '' : typeof v === 'object' ? (Array.isArray(v) ? v.join(', ') : v.en ?? JSON.stringify(v)) : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)

// Generic list + editor for one table. cfg: { table, title, pk, order, select, list: [[key,label]], fields: [...], filter: {col: val}, defaults, canDelete, canCreate, extra(row) }
export default function Crud({ cfg, onOpen }) {
  const pk = cfg.pk || 'id'
  const [rows, setRows] = useState(null); const [edit, setEdit] = useState(null); const [q, setQ] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const filterKey = JSON.stringify(cfg.filter || {})
  const load = useCallback(async () => {
    let query = supabase().from(cfg.table).select(cfg.select || '*')
    for (const [k, v] of Object.entries(cfg.filter || {})) query = query.eq(k, v)
    for (const o of (cfg.order || [])) query = query.order(o[0], { ascending: o[1] !== 'desc' })
    const { data, error } = await query.limit(cfg.limit || 1000)
    if (error) setMsg(error.message); setRows(data || [])
  }, [cfg.table, filterKey]) // eslint-disable-line
  useEffect(() => { setEdit(null); load() }, [load])

  async function save() {
    setBusy(true); setMsg('')
    const body = {}
    for (const f of cfg.fields) if (!f.readOnly) body[f.key] = edit[f.key] ?? (f.type === 'bool' ? false : null)
    Object.assign(body, cfg.filter || {})
    const isNew = edit.__new
    const res = isNew ? await supabase().from(cfg.table).insert(body).select().single() : await supabase().from(cfg.table).update(body).eq(pk, edit[pk]).select().single()
    setBusy(false)
    if (res.error) return setMsg(res.error.message)
    setMsg('Saved'); setEdit(cfg.keepOpen ? res.data : null); load()
  }
  async function remove() {
    if (!window.confirm('Delete this permanently?')) return
    const { error } = await supabase().from(cfg.table).delete().eq(pk, edit[pk])
    if (error) return setMsg(error.message)
    setEdit(null); load()
  }
  const shown = (rows || []).filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()))

  if (edit) return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold">{edit.__new ? `New ${cfg.singular || 'item'}` : `Edit ${cfg.singular || 'item'}`}</h3>
        <Btn onClick={() => { setEdit(null); setMsg('') }}>Back to list</Btn>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {cfg.fields.map((f) => f.readOnly ? <div key={f.key}><p className="label !text-[13px]">{f.label}</p><p className="py-2 text-sm">{show(edit[f.key])}</p></div>
          : <Field key={f.key} f={f} value={edit[f.key]} onChange={(v) => setEdit((e) => ({ ...e, [f.key]: v }))} />)}
      </div>
      {msg ? <p className="mt-3 text-sm font-medium text-alert" role="status">{msg}</p> : null}
      <div className="mt-5 flex flex-wrap gap-2">
        <Btn kind="primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</Btn>
        {!edit.__new && cfg.canDelete !== false ? <Btn kind="danger" onClick={remove}>Delete</Btn> : null}
      </div>
      {!edit.__new && cfg.extra ? <div className="mt-8 border-t border-line pt-6">{cfg.extra(edit, load)}</div> : null}
    </Card>
  )
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">{cfg.title} <span className="text-sm font-medium text-ink-soft">{rows ? shown.length : ''}</span></h2>
        <div className="flex gap-2">
          <input className="field !w-52 !py-2 text-sm" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
          {cfg.canCreate !== false ? <Btn kind="primary" onClick={() => setEdit({ __new: true, ...(cfg.defaults || {}) })}>Add</Btn> : null}
        </div>
      </div>
      {msg ? <p className="mb-2 text-sm text-alert">{msg}</p> : null}
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-mist text-start"><tr>{cfg.list.map(([k, label]) => <th key={k} className="px-3 py-2.5 text-start font-semibold whitespace-nowrap">{label}</th>)}</tr></thead>
          <tbody>
            {rows == null ? <tr><td className="px-3 py-6 text-ink-soft" colSpan={cfg.list.length}>Loading…</td></tr> : null}
            {rows && !shown.length ? <tr><td className="px-3 py-6 text-ink-soft" colSpan={cfg.list.length}>Nothing here yet. Use Add to create the first one.</td></tr> : null}
            {shown.map((r) => (
              <tr key={r[pk]} className="cursor-pointer border-t border-line hover:bg-mist/60" onClick={() => (onOpen ? onOpen(r) : setEdit(r))}>
                {cfg.list.map(([k, , render]) => <td key={k} className="max-w-xs truncate px-3 py-2.5">{render ? render(r) : show(r[k])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
