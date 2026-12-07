'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/browser'
import { aed, waLink } from '@/lib/format'
import { SITE_URL } from '@/lib/config'
import { Btn, Card, Badge, cx } from './ui'

export const STATUS = { new: ['New', 'sun'], confirmed: ['Confirmed, awaiting payment', 'ink'], paid: ['Paid', 'green'], ticketed: ['Tickets sent', 'green'], completed: ['Completed', 'mist'], cancelled: ['Cancelled', 'red'], refunded: ['Refunded', 'red'] }
const NEXT = { new: [['confirmed', 'Confirm availability']], confirmed: [['paid', 'Mark as paid']], paid: [['ticketed', 'Mark tickets sent']], ticketed: [['completed', 'Mark completed']], completed: [], cancelled: [['new', 'Reopen']], refunded: [] }

export default function Bookings({ role }) {
  const [rows, setRows] = useState(null); const [open, setOpen] = useState(null); const [filter, setFilter] = useState('active'); const [q, setQ] = useState(''); const [msg, setMsg] = useState('')
  const load = useCallback(async () => {
    const { data, error } = await supabase().from('bookings').select('*, booking_items(*), booking_private(*), booking_events(*), partners(name)').order('created_at', { ascending: false }).limit(500)
    if (error) setMsg(error.message); setRows(data || [])
    setOpen((o) => (o ? (data || []).find((r) => r.id === o.id) || null : null))
  }, [])
  useEffect(() => { load() }, [load])

  const shown = (rows || []).filter((r) => (filter === 'all' || (filter === 'active' ? !['completed', 'cancelled', 'refunded'].includes(r.status) : r.status === filter))
    && (!q || `${r.ref} ${r.customer_name} ${r.phone} ${r.email}`.toLowerCase().includes(q.toLowerCase())))

  if (open) return <Detail b={open} role={role} back={() => setOpen(null)} reload={load} />
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">Bookings <span className="text-sm font-medium text-ink-soft">{shown.length}</span></h2>
        <div className="flex flex-wrap gap-2">
          <select className="field !w-auto !py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="active">Open bookings</option><option value="all">All</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}
          </select>
          <input className="field !w-52 !py-2 text-sm" placeholder="Reference, name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
          <Btn onClick={load}>Refresh</Btn>
        </div>
      </div>
      {msg ? <p className="mb-2 text-sm text-alert">{msg}</p> : null}
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-mist"><tr>{['Reference', 'Status', 'Customer', 'Tickets', 'Visit date', 'Total', 'Source', 'Received'].map((h) => <th key={h} className="px-3 py-2.5 text-start font-semibold whitespace-nowrap">{h}</th>)}</tr></thead>
          <tbody>
            {rows == null ? <tr><td colSpan={8} className="px-3 py-6 text-ink-soft">Loading…</td></tr> : null}
            {rows && !shown.length ? <tr><td colSpan={8} className="px-3 py-6 text-ink-soft">No bookings match. New requests from the website appear here.</td></tr> : null}
            {shown.map((r) => (
              <tr key={r.id} className="cursor-pointer border-t border-line hover:bg-mist/60" onClick={() => setOpen(r)}>
                <td className="px-3 py-2.5 font-bold tabular-nums">{r.ref}</td>
                <td className="px-3 py-2.5"><Badge tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge></td>
                <td className="px-3 py-2.5">{r.customer_name}<span className="block text-xs text-ink-soft">{r.phone}</span></td>
                <td className="max-w-56 truncate px-3 py-2.5">{r.booking_items.map((i) => i.title).join(', ')}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">{r.visit_date || ''}</td>
                <td className="px-3 py-2.5 font-semibold tabular-nums whitespace-nowrap">{aed(r.total_due)}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">{r.partners?.name || r.channel}</td>
                <td className="px-3 py-2.5 whitespace-nowrap text-ink-soft">{new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dubai' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

function Detail({ b, role, back, reload }) {
  const priv = Array.isArray(b.booking_private) ? b.booking_private[0] : b.booking_private
  const [f, setF] = useState({ payment_link: b.payment_link || '', payment_method: b.payment_method || '', paid_amount: b.paid_amount ?? '', total_due: b.total_due, visit_date: b.visit_date || '', internal_notes: priv?.internal_notes || '', assigned_to: priv?.assigned_to || '' })
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const cost = priv?.cost_total
  async function save(extra = {}) {
    setBusy(true); setMsg('')
    const { error } = await supabase().from('bookings').update({ payment_link: f.payment_link || null, payment_method: f.payment_method || null, paid_amount: f.paid_amount === '' ? null : Number(f.paid_amount), total_due: Number(f.total_due), visit_date: f.visit_date || null, ...extra }).eq('id', b.id)
    const r2 = await supabase().from('booking_private').upsert({ booking_id: b.id, cost_total: cost ?? null, internal_notes: f.internal_notes || null, assigned_to: f.assigned_to || null })
    setBusy(false); setMsg(error?.message || r2.error?.message || 'Saved'); reload()
  }
  const setStatus = (s) => { if (s === 'confirmed' && !f.payment_link && !window.confirm('No payment link has been added yet. Confirm anyway?')) return; save({ status: s, ...(s === 'paid' ? { paid_at: new Date().toISOString(), paid_amount: f.paid_amount === '' ? Number(f.total_due) : Number(f.paid_amount) } : {}) }) }
  const items = b.booking_items.map((i) => `${i.title} (${i.option_title}) x${i.adults + i.children + i.units}`).join(', ')
  const templates = [
    ['Confirmation and payment link', `Hi ${b.customer_name}, this is Yondo Experiences. Your booking ${b.ref} is confirmed${b.visit_date ? ` for ${b.visit_date}` : ''}: ${items}. Total AED ${f.total_due}.${f.payment_link ? ` Pay securely here: ${f.payment_link}` : ''} You can check the status any time at ${SITE_URL}/track?ref=${b.ref}`],
    ['Payment received', `Hi ${b.customer_name}, we have received your payment for booking ${b.ref}. Your e-tickets are being issued and will reach you here shortly.`],
    ['Not available', `Hi ${b.customer_name}, this is Yondo Experiences about booking ${b.ref}. Unfortunately that ticket is not available on your date. Would another date or a similar experience work for you?`],
  ]
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-2xl font-extrabold tracking-wider">{b.ref}</p><Badge tone={STATUS[b.status][1]}>{STATUS[b.status][0]}</Badge></div>
          <Btn onClick={back}>Back to bookings</Btn>
        </div>
        <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div><dt className="text-ink-soft">Customer</dt><dd className="font-semibold">{b.customer_name}</dd></div>
          <div><dt className="text-ink-soft">Phone</dt><dd className="font-semibold">{b.phone}</dd></div>
          <div><dt className="text-ink-soft">Email</dt><dd className="font-semibold">{b.email || 'Not given'}</dd></div>
          <div><dt className="text-ink-soft">Staying in</dt><dd className="font-semibold">{b.pickup_from || 'Not given'}</dd></div>
          <div><dt className="text-ink-soft">Source</dt><dd className="font-semibold">{b.partners?.name ? `${b.partners.name} (${b.channel})` : b.channel}{b.coupon_code ? `, code ${b.coupon_code}` : ''}</dd></div>
          <div><dt className="text-ink-soft">Language</dt><dd className="font-semibold uppercase">{b.locale}</dd></div>
          {b.notes ? <div className="sm:col-span-2"><dt className="text-ink-soft">Customer note</dt><dd>{b.notes}</dd></div> : null}
        </dl>
        <table className="mt-5 w-full text-sm">
          <thead><tr className="border-b border-line text-start">{['Ticket', 'Adults', 'Children', 'Qty', 'Line total'].map((h) => <th key={h} className="py-2 text-start font-semibold">{h}</th>)}</tr></thead>
          <tbody>{b.booking_items.map((i) => <tr key={i.id} className="border-b border-line"><td className="py-2">{i.title}<span className="block text-xs text-ink-soft">{i.option_title}</span></td><td>{i.adults}</td><td>{i.children}</td><td>{i.units}</td><td className="font-semibold tabular-nums">{aed(i.line_total)}</td></tr>)}</tbody>
        </table>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-ink-soft">Ticket total</dt><dd className="font-bold">{aed(b.sell_total)}</dd></div>
          <div><dt className="text-ink-soft">Discount</dt><dd className="font-bold">{aed(b.discount)}</dd></div>
          {cost != null ? <div><dt className="text-ink-soft">Supplier cost</dt><dd className="font-bold">{aed(cost)}</dd></div> : null}
          {cost != null ? <div><dt className="text-ink-soft">Margin before fees</dt><dd className={cx('font-bold', b.total_due - cost < 0 && 'text-alert')}>{aed(Math.round((b.total_due - cost - (b.commission || 0)) * 100) / 100)}</dd></div> : null}
          {b.commission > 0 ? <div><dt className="text-ink-soft">Partner commission</dt><dd className="font-bold">{aed(b.commission)}</dd></div> : null}
        </dl>
        <h3 className="mt-6 font-bold">History</h3>
        <ul className="mt-2 space-y-1 text-sm text-ink-soft">{[...b.booking_events].sort((a, c) => (a.at > c.at ? 1 : -1)).map((e) => <li key={e.id}>{new Date(e.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dubai' })}: {e.kind}{e.note ? ` (${e.note})` : ''}{e.actor ? ` by ${e.actor}` : ''}</li>)}</ul>
      </Card>
      <div className="grid gap-5 content-start">
        <Card className="p-5">
          <h3 className="font-bold">Next step</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {NEXT[b.status].map(([s, label]) => <Btn key={s} kind="sun" disabled={busy} onClick={() => setStatus(s)}>{label}</Btn>)}
            {!['cancelled', 'refunded', 'completed'].includes(b.status) ? <Btn kind="danger" disabled={busy} onClick={() => window.confirm('Cancel this booking?') && save({ status: 'cancelled' })}>Cancel booking</Btn> : null}
            {['paid', 'ticketed', 'completed'].includes(b.status) && ['owner', 'finance'].includes(role) ? <Btn kind="danger" disabled={busy} onClick={() => window.confirm('Mark this booking as refunded?') && save({ status: 'refunded' })}>Mark refunded</Btn> : null}
          </div>
          <div className="mt-4 grid gap-3">
            <div><label className="label !text-[13px]">Payment link</label><input className="field text-sm" value={f.payment_link} onChange={on('payment_link')} placeholder="Paste the Stripe payment link" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label !text-[13px]">Total due (AED)</label><input className="field text-sm" type="number" step="any" value={f.total_due} onChange={on('total_due')} /></div>
              <div><label className="label !text-[13px]">Amount paid (AED)</label><input className="field text-sm" type="number" step="any" value={f.paid_amount} onChange={on('paid_amount')} /></div>
              <div><label className="label !text-[13px]">Paid by</label><select className="field text-sm" value={f.payment_method} onChange={on('payment_method')}><option value="">Not paid</option><option value="card_link">Card payment link</option><option value="bank_transfer">Bank transfer</option><option value="cash">Cash</option><option value="partner_account">Partner account</option></select></div>
              <div><label className="label !text-[13px]">Visit date</label><input className="field text-sm" type="date" value={f.visit_date} onChange={on('visit_date')} /></div>
            </div>
            <div><label className="label !text-[13px]">Handled by</label><input className="field text-sm" value={f.assigned_to} onChange={on('assigned_to')} /></div>
            <div><label className="label !text-[13px]">Team notes (never shown to the customer)</label><textarea className="field text-sm" rows={3} value={f.internal_notes} onChange={on('internal_notes')} /></div>
          </div>
          {msg ? <p className="mt-2 text-sm font-medium text-teal-deep" role="status">{msg}</p> : null}
          <Btn kind="primary" className="mt-3" disabled={busy} onClick={() => save()}>Save changes</Btn>
        </Card>
        <Card className="p-5">
          <h3 className="font-bold">Message the customer on WhatsApp</h3>
          <div className="mt-3 grid gap-2">{templates.map(([label, text]) => <a key={label} className="btn btn-line !justify-start !py-2 text-sm" href={waLink(b.phone, text)} target="_blank" rel="noopener">{label}</a>)}</div>
        </Card>
      </div>
    </div>
  )
}
