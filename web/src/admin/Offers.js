'use client'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/browser'
import { aed } from '@/lib/format'
import { Btn, Card, Badge, cx } from './ui'

const KINDS = [['adult', 'Adult'], ['child', 'Child'], ['trip', 'Per booking']]
// Profit on one unit after the payment fee, and whether that is a loss, thin or healthy.
function judge(sell, cost, rules) {
  if (sell == null || sell === '') return null
  const s = Number(sell), c = Number(cost || 0)
  const net = Math.round((s * (1 - rules.fee_pct / 100) - c) * 100) / 100
  const pct = s > 0 ? Math.round((net / s) * 1000) / 10 : 0
  const level = net < 0 ? 'loss' : net < rules.profit_floor || pct < rules.thin_margin_pct ? 'thin' : 'ok'
  return { net, pct, level, safe: Math.ceil((c + rules.profit_floor) / (1 - rules.fee_pct / 100)) }
}
const TONE = { loss: ['Loss', 'red'], thin: ['Thin margin', 'sun'], ok: ['Healthy', 'green'] }

export default function Offers() {
  const [rules, setRules] = useState({ fee_pct: 10, profit_floor: 5, thin_margin_pct: 5 })
  const [exps, setExps] = useState(null); const [open, setOpen] = useState(null); const [draft, setDraft] = useState({}); const [bulk, setBulk] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [q, setQ] = useState('')
  async function load() {
    const sb = supabase()
    const [{ data: ps }, { data, error }] = await Promise.all([
      sb.from('private_settings').select('value').eq('key', 'pricing').maybeSingle(),
      sb.from('experiences').select('id,name,active,ticket_options(id,name,is_addon,active,sort,price_periods(id,starts_on,ends_on,active,sell_adult,sell_child,sell_trip,list_adult,list_child,list_trip,price_costs(cost_adult,cost_child,cost_trip)))').order('slug').limit(500),
    ])
    if (error) setMsg(error.message)
    if (ps?.value) setRules((r) => ({ ...r, ...ps.value }))
    setExps(data || [])
  }
  useEffect(() => { load() }, [])
  const today = new Date().toISOString().slice(0, 10)
  const rowsOf = (e) => (e.ticket_options || []).sort((a, b) => a.sort - b.sort).flatMap((o) => (o.price_periods || []).filter((p) => p.ends_on >= today).sort((a, b) => (a.starts_on > b.starts_on ? 1 : -1)).map((p) => ({ o, p, cost: (Array.isArray(p.price_costs) ? p.price_costs[0] : p.price_costs) || {} })))
  const val = (p, k) => (draft[p.id]?.[k] !== undefined ? draft[p.id][k] : p[`sell_${k}`])
  const worst = (r) => { const order = { loss: 0, thin: 1, ok: 2 }; return KINDS.map(([k]) => (r.p[`list_${k}`] != null || r.p[`sell_${k}`] != null ? judge(val(r.p, k), r.cost[`cost_${k}`] ?? (k === 'child' ? r.cost.cost_adult : 0), rules) : null)).filter(Boolean).sort((a, b) => order[a.level] - order[b.level])[0] }
  const summary = useMemo(() => (exps || []).map((e) => { const rows = rowsOf(e); const j = rows.map(worst).filter(Boolean)
    const off = Math.max(0, ...rows.map((r) => { const l = Number(r.p.list_adult ?? r.p.list_trip), s = Number(r.p.sell_adult ?? r.p.sell_trip); return l > s ? Math.round(100 * (1 - s / l)) : 0 }))
    return { e, n: rows.length, loss: j.filter((x) => x.level === 'loss').length, thin: j.filter((x) => x.level === 'thin').length, off } }), [exps, rules]) // eslint-disable-line

  async function save(e) {
    const rows = rowsOf(e).filter((r) => draft[r.p.id])
    const losses = rows.filter((r) => worst(r)?.level === 'loss').length
    if (losses && !window.confirm(`${losses} price${losses > 1 ? 's' : ''} would sell at a loss after the ${rules.fee_pct}% payment fee. Save anyway?`)) return
    setBusy(true); setMsg('')
    for (const r of rows) {
      const body = {}; for (const [k] of KINDS) if (draft[r.p.id][k] !== undefined) body[`sell_${k}`] = draft[r.p.id][k] === '' ? null : Number(draft[r.p.id][k])
      if (draft[r.p.id].active !== undefined) body.active = draft[r.p.id].active
      const { error } = await supabase().from('price_periods').update(body).eq('id', r.p.id)
      if (error) { setBusy(false); return setMsg(error.message) }
    }
    setBusy(false); setDraft({}); setMsg(`${rows.length} price${rows.length === 1 ? '' : 's'} saved. The website shows them within a minute.`); load()
  }
  function applyBulk(e, pct) {
    const d = { ...draft }
    for (const r of rowsOf(e)) { d[r.p.id] = { ...(d[r.p.id] || {}) }; for (const [k] of KINDS) if (r.p[`list_${k}`] != null) d[r.p.id][k] = pct === 0 ? Number(r.p[`list_${k}`]) : Math.round(Number(r.p[`list_${k}`]) * (1 - pct / 100)) }
    setDraft(d)
  }

  if (open) {
    const e = (exps || []).find((x) => x.id === open); if (!e) return null
    const rows = rowsOf(e); const dirty = rows.some((r) => draft[r.p.id])
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-extrabold">{e.name?.en}: offer prices</h2><Btn onClick={() => { setOpen(null); setDraft({}); setMsg('') }}>All activities</Btn></div>
        <Card className="mb-4 p-4">
          <p className="text-sm text-ink-soft">The standard price is shown crossed out on the website and your offer price is what the customer pays. Profit is the offer price minus the {rules.fee_pct}% payment fee and the supplier cost. Under AED {rules.profit_floor} or under {rules.thin_margin_pct}% counts as a thin margin.</p>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <div><label className="label !text-[13px]">Discount for every ticket here (%)</label><input className="field !w-40 text-sm" type="number" min="0" max="90" step="any" value={bulk} onChange={(ev) => setBulk(ev.target.value)} /></div>
            <Btn kind="primary" onClick={() => bulk !== '' && applyBulk(e, Number(bulk))}>Fill in</Btn><Btn onClick={() => applyBulk(e, 0)}>Back to standard prices</Btn>
          </div>
        </Card>
        {msg ? <p className="mb-3 text-sm font-medium text-teal-deep" role="status">{msg}</p> : null}
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead className="bg-mist"><tr>{['Ticket and dates', 'Price for', 'Standard', 'Cost', 'Offer price', 'Profit after fee', 'Check', 'On website'].map((h) => <th key={h} className="px-3 py-2.5 text-start font-semibold whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {!rows.length ? <tr><td colSpan={8} className="px-3 py-6 text-ink-soft">This activity has no current prices. Add them under Experiences, or upload the price list.</td></tr> : null}
              {rows.flatMap((r) => KINDS.filter(([k]) => r.p[`list_${k}`] != null || r.p[`sell_${k}`] != null).map(([k, label], i) => {
                const cost = r.cost[`cost_${k}`] ?? (k === 'child' ? r.cost.cost_adult : null); const v = val(r.p, k); const j = judge(v, cost, rules); const list = r.p[`list_${k}`]
                const active = draft[r.p.id]?.active !== undefined ? draft[r.p.id].active : r.p.active
                return (
                  <tr key={`${r.p.id}-${k}`} className={cx('align-top', i === 0 ? 'border-t border-line' : '')}>
                    <td className="px-3 py-2">{i === 0 ? <>{r.o.name?.en}{r.o.is_addon ? ' (add-on)' : ''}<span className="block text-xs text-ink-soft whitespace-nowrap">{r.p.starts_on > today ? r.p.starts_on : today} to {r.p.ends_on}</span></> : null}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{label}</td>
                    <td className="px-3 py-2 tabular-nums whitespace-nowrap">{aed(list)}</td>
                    <td className="px-3 py-2 tabular-nums whitespace-nowrap">{cost != null ? aed(cost) : 'Not set'}</td>
                    <td className="px-3 py-1.5"><input className={cx('field !w-28 !py-1.5 text-sm tabular-nums', j?.level === 'loss' && '!border-alert', j?.level === 'thin' && '!border-sun')} type="number" step="any" value={v ?? ''} onChange={(ev) => setDraft((d) => ({ ...d, [r.p.id]: { ...(d[r.p.id] || {}), [k]: ev.target.value } }))} />
                      {list != null && v !== '' && v != null && Number(v) < Number(list) ? <span className="ms-2 text-xs font-semibold text-teal-deep">−{Math.round(100 * (1 - Number(v) / Number(list)))}%</span> : null}
                      {list != null && Number(v) > Number(list) ? <span className="ms-2 text-xs font-semibold text-alert">Above standard</span> : null}</td>
                    <td className={cx('px-3 py-2 font-semibold tabular-nums whitespace-nowrap', j?.level === 'loss' && 'text-alert')}>{j ? `${aed(j.net)} (${j.pct}%)` : ''}</td>
                    <td className="px-3 py-2">{j ? <><Badge tone={TONE[j.level][1]}>{TONE[j.level][0]}</Badge>{j.level !== 'ok' && cost != null ? <span className="mt-1 block text-xs text-ink-soft whitespace-nowrap">Lowest safe price {aed(j.safe)}</span> : null}</> : null}</td>
                    <td className="px-3 py-2">{i === 0 ? <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-[#0a7f86]" checked={!!active} onChange={(ev) => setDraft((d) => ({ ...d, [r.p.id]: { ...(d[r.p.id] || {}), active: ev.target.checked } }))} /><span className="text-xs">{active ? 'Shown' : 'Hidden'}</span></label> : null}</td>
                  </tr>
                )
              }))}
            </tbody>
          </table>
        </Card>
        <div className="sticky bottom-0 mt-4 flex gap-2 bg-mist/90 py-3"><Btn kind="primary" disabled={!dirty || busy} onClick={() => save(e)}>{busy ? 'Saving…' : 'Save offer prices'}</Btn>{dirty ? <Btn onClick={() => setDraft({})}>Discard changes</Btn> : null}</div>
      </div>
    )
  }
  const shown = summary.filter((s) => !q || s.e.name?.en?.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-extrabold">Offers and margins</h2><input className="field !w-64 !py-2 text-sm" placeholder="Search an activity" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <p className="mb-3 text-sm text-ink-soft">Open an activity to set its offer prices. Each price is checked against the supplier cost and the {rules.fee_pct}% payment fee.</p>
      {msg ? <p className="mb-2 text-sm text-alert">{msg}</p> : null}
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-mist"><tr>{['Activity', 'Current prices', 'Biggest offer', 'Selling at a loss', 'Thin margin'].map((h) => <th key={h} className="px-3 py-2.5 text-start font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {exps == null ? <tr><td colSpan={5} className="px-3 py-6 text-ink-soft">Loading…</td></tr> : null}
            {shown.map((s) => (
              <tr key={s.e.id} className="cursor-pointer border-t border-line hover:bg-mist/60" onClick={() => { setOpen(s.e.id); setBulk(''); setMsg('') }}>
                <td className="px-3 py-2.5 font-medium">{s.e.name?.en}{!s.e.active ? <span className="ms-2 text-xs text-ink-soft">(hidden)</span> : null}</td><td className="px-3 py-2.5 tabular-nums">{s.n}</td>
                <td className="px-3 py-2.5">{s.off ? <Badge tone="sun">Up to {s.off}% off</Badge> : <span className="text-ink-soft">No offer</span>}</td>
                <td className="px-3 py-2.5">{s.loss ? <Badge tone="red">{s.loss}</Badge> : ''}</td><td className="px-3 py-2.5">{s.thin ? <Badge tone="sun">{s.thin}</Badge> : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
