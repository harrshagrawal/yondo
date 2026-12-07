'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/browser'
import { aed } from '@/lib/format'
import { Btn, Card, Badge } from './ui'

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()
const slugify = (s) => norm(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
const num = (x) => { const n = Number(x); return x === '' || x == null || Number.isNaN(n) || n === 0 ? null : Math.round(n * 100) / 100 }
function toDate(v, XLSX) {
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (typeof v === 'number') { const d = XLSX.SSF.parse_date_code(v); return `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}` }
  const m = String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`
  return String(v).slice(0, 10)
}

export default function Prices() {
  const [rules, setRules] = useState({ fee_pct: 10, profit_floor: 5 }); const [low, setLow] = useState(null); const [plan, setPlan] = useState(null); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  async function loadLow() {
    const { data: ps } = await supabase().from('private_settings').select('value').eq('key', 'pricing').maybeSingle()
    const r = { fee_pct: 10, profit_floor: 5, ...(ps?.value || {}) }; setRules(r)
    const { data } = await supabase().from('price_periods').select('id,starts_on,ends_on,sell_adult,sell_child,sell_trip,active,price_costs(cost_adult,cost_child,cost_trip),ticket_options(name,experiences(name))').gte('ends_on', new Date().toISOString().slice(0, 10)).limit(2000)
    setLow((data || []).map((p) => { const c = Array.isArray(p.price_costs) ? p.price_costs[0] : p.price_costs; const sell = Number(p.sell_adult || 0) + Number(p.sell_trip || 0); const cost = Number(c?.cost_adult || 0) + Number(c?.cost_trip || 0)
      return { ...p, sell, cost, net: Math.round((sell * (1 - r.fee_pct / 100) - cost) * 100) / 100 } }).filter((p) => p.net < r.profit_floor || !p.active).sort((a, b) => a.net - b.net))
  }
  useEffect(() => { loadLow() }, [])

  async function readFile(file) {
    setMsg(''); setPlan(null)
    const XLSX = await import('xlsx')
    const wb = XLSX.read(await file.arrayBuffer())
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true }).slice(1).filter((r) => r && r[0])
    if (!rows.length) return setMsg('No rows found. The first sheet needs the supplier columns: attraction, ticket, origins, start, end, then six price columns.')
    const [{ data: exps }, { data: opts }, { data: pers }] = await Promise.all([
      supabase().from('experiences').select('id,source_name,slug'), supabase().from('ticket_options').select('id,experience_id,source_name'),
      supabase().from('price_periods').select('option_id,starts_on,ends_on,sell_adult,sell_child,sell_trip,list_adult,list_child,list_trip').limit(5000)])
    const expBy = Object.fromEntries((exps || []).map((e) => [e.source_name, e])); const optBy = Object.fromEntries((opts || []).map((o) => [`${o.experience_id}|${o.source_name}`, o]))
    const oldKey = new Set((pers || []).map((p) => `${p.option_id}|${p.starts_on}|${p.ends_on}|${Number(p.list_adult || 0)}|${Number(p.list_child || 0)}|${Number(p.list_trip || 0)}`))
    const oldBy = Object.fromEntries((pers || []).map((p) => [`${p.option_id}|${p.starts_on}|${p.ends_on}`, p]))
    const keep = (old, k, list) => { const ol = Number(old?.[`list_${k}`]), os = Number(old?.[`sell_${k}`]); return list != null && ol > 0 && os > 0 && os < ol ? Math.round(list * (os / ol)) : list }
    const groups = {}; let changed = 0
    for (const r of rows) {
      const att = norm(r[0]), tix = norm(r[1]); const g = (groups[att] ||= { att, exp: expBy[att], options: {} })
      const o = (g.options[tix] ||= { tix, origins: norm(r[2]).split(',').map((s) => s.trim()).filter(Boolean), opt: g.exp ? optBy[`${g.exp.id}|${tix}`] : null, periods: [] })
      const p = { starts_on: toDate(r[3], XLSX), ends_on: toDate(r[4], XLSX), sell_adult: num(r[5]), sell_child: num(r[6]), sell_trip: num(r[7]), cost_adult: num(r[8]), cost_child: num(r[9]), cost_trip: num(r[10]) }
      p.list_adult = p.sell_adult; p.list_child = p.sell_child; p.list_trip = p.sell_trip
      const old = o.opt ? oldBy[`${o.opt.id}|${p.starts_on}|${p.ends_on}`] : null
      if (old) { p.sell_adult = keep(old, 'adult', p.list_adult); p.sell_child = keep(old, 'child', p.list_child); p.sell_trip = keep(old, 'trip', p.list_trip) }
      p.active = ((p.sell_adult || 0) + (p.sell_trip || 0)) * (1 - rules.fee_pct / 100) - ((p.cost_adult || 0) + (p.cost_trip || 0)) >= rules.profit_floor
      if (!o.opt || !oldKey.has(`${o.opt.id}|${p.starts_on}|${p.ends_on}|${p.list_adult || 0}|${p.list_child || 0}|${p.list_trip || 0}`)) changed++
      o.periods.push(p)
    }
    const list = Object.values(groups)
    setPlan({ list, rows: rows.length, changed, newExps: list.filter((g) => !g.exp).map((g) => g.att), newOpts: list.flatMap((g) => Object.values(g.options).filter((o) => !o.opt).map((o) => `${g.att}: ${o.tix}`)), hidden: list.flatMap((g) => Object.values(g.options).flatMap((o) => o.periods.filter((p) => !p.active))).length })
  }
  async function apply() {
    setBusy(true); setMsg('')
    try {
      const sb = supabase()
      for (const g of plan.list) {
        if (!g.exp) { const { data, error } = await sb.from('experiences').insert({ slug: slugify(g.att), source_name: g.att, name: { en: g.att }, active: false }).select('id').single(); if (error) throw error; g.exp = data }
        for (const o of Object.values(g.options)) {
          if (!o.opt) { const { data, error } = await sb.from('ticket_options').insert({ experience_id: g.exp.id, source_name: o.tix, name: { en: o.tix }, origins: o.origins, is_addon: /meal voucher|q-?fast|add[- ]?on|addon|upgrade/i.test(o.tix) }).select('id').single(); if (error) throw error; o.opt = data }
        }
      }
      const all = plan.list.flatMap((g) => Object.values(g.options))
      const ids = all.map((o) => o.opt.id)
      for (let i = 0; i < ids.length; i += 60) { const { error } = await sb.from('price_periods').delete().in('option_id', ids.slice(i, i + 60)); if (error) throw error }
      const flat = all.flatMap((o) => o.periods.map((p) => ({ o, p })))
      for (let i = 0; i < flat.length; i += 200) {
        const chunk = flat.slice(i, i + 200)
        const { data, error } = await sb.from('price_periods').insert(chunk.map(({ o, p }) => ({ option_id: o.opt.id, starts_on: p.starts_on, ends_on: p.ends_on, sell_adult: p.sell_adult, sell_child: p.sell_child, sell_trip: p.sell_trip, list_adult: p.list_adult, list_child: p.list_child, list_trip: p.list_trip, active: p.active }))).select('id,option_id,starts_on,ends_on,sell_adult,sell_trip')
        if (error) throw error
        const pool = [...data]
        const costs = chunk.map(({ o, p }) => { const k = pool.findIndex((d) => d.option_id === o.opt.id && d.starts_on === p.starts_on && d.ends_on === p.ends_on && Number(d.sell_adult || 0) === (p.sell_adult || 0) && Number(d.sell_trip || 0) === (p.sell_trip || 0)); const [d] = pool.splice(k, 1); return { period_id: d.id, cost_adult: p.cost_adult, cost_child: p.cost_child, cost_trip: p.cost_trip } })
        const r2 = await sb.from('price_costs').insert(costs); if (r2.error) throw r2.error
      }
      setMsg(`Prices updated: ${flat.length} price rows across ${all.length} tickets. The website shows them within a minute.`); setPlan(null); loadLow()
    } catch (e) { setMsg(`Stopped: ${e.message}. Nothing else was changed after this point; upload the file again to retry.`) }
    setBusy(false)
  }
  async function toggle(p) { await supabase().from('price_periods').update({ active: !p.active }).eq('id', p.id); loadLow() }

  return (
    <div className="grid gap-6">
      <Card className="p-5">
        <h2 className="text-xl font-extrabold">Update prices from the supplier price list</h2>
        <p className="mt-1 text-sm text-ink-soft">Upload the Excel file. You see what will change before anything is saved. Standard prices for every ticket in the file are replaced, and any offer you set keeps the same percentage. Tickets not in the file are left alone.</p>
        <input type="file" accept=".xlsx,.xls,.csv" className="mt-4 block text-sm" onChange={(e) => e.target.files?.[0] && readFile(e.target.files[0])} />
        {plan ? (
          <div className="mt-5 rounded-lg bg-mist p-4 text-sm">
            <p className="font-bold">{plan.rows} price rows read. {plan.changed} are new or changed.</p>
            <ul className="mt-2 list-disc ps-5 space-y-1">
              <li>{plan.newExps.length} new attractions (added hidden, so you can write their page first){plan.newExps.length ? `: ${plan.newExps.join('; ')}` : ''}</li>
              <li>{plan.newOpts.length} new ticket types{plan.newOpts.length ? `: ${plan.newOpts.slice(0, 12).join('; ')}${plan.newOpts.length > 12 ? '…' : ''}` : ''}</li>
              <li>{plan.hidden} price rows will stay hidden because profit after the {rules.fee_pct}% payment fee is under AED {rules.profit_floor}</li>
            </ul>
            <div className="mt-4 flex gap-2"><Btn kind="primary" disabled={busy} onClick={apply}>{busy ? 'Updating…' : 'Apply these prices'}</Btn><Btn onClick={() => setPlan(null)}>Discard</Btn></div>
          </div>
        ) : null}
        {msg ? <p className="mt-3 text-sm font-medium" role="status">{msg}</p> : null}
      </Card>
      <div>
        <h2 className="mb-1 text-xl font-extrabold">Hidden or low-profit prices <span className="text-sm font-medium text-ink-soft">{low?.length ?? ''}</span></h2>
        <p className="mb-3 text-sm text-ink-soft">Profit is the selling price minus the {rules.fee_pct}% payment fee and the supplier cost. Hidden prices are not sold on the website.</p>
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-mist"><tr>{['Ticket', 'Dates', 'Sell', 'Cost', 'Profit after fee', 'On website', ''].map((h) => <th key={h} className="px-3 py-2.5 text-start font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {low == null ? <tr><td colSpan={7} className="px-3 py-6 text-ink-soft">Loading…</td></tr> : null}
              {low && !low.length ? <tr><td colSpan={7} className="px-3 py-6 text-ink-soft">Every current price clears the profit floor.</td></tr> : null}
              {(low || []).map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="px-3 py-2">{p.ticket_options?.experiences?.name?.en}<span className="block text-xs text-ink-soft">{p.ticket_options?.name?.en}</span></td>
                  <td className="px-3 py-2 whitespace-nowrap">{p.starts_on} to {p.ends_on}</td><td className="px-3 py-2 tabular-nums">{aed(p.sell)}</td><td className="px-3 py-2 tabular-nums">{aed(p.cost)}</td>
                  <td className="px-3 py-2 font-semibold tabular-nums">{aed(p.net)}</td><td className="px-3 py-2">{p.active ? <Badge tone="green">Shown</Badge> : <Badge tone="red">Hidden</Badge>}</td>
                  <td className="px-3 py-2"><Btn onClick={() => toggle(p)}>{p.active ? 'Hide' : 'Show anyway'}</Btn></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  )
}
