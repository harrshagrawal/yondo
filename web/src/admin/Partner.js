'use client'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/browser'
import { aed } from '@/lib/format'
import { DICT } from '@/lib/dict'
import { bookingLabels } from '@/lib/labels'
import BookingPanel from '@/components/BookingPanel'
import { useSession, SignIn, NewPassword } from './Auth'
import { STATUS } from './Bookings'
import { Btn, Card, Badge, cx } from './ui'

const L = bookingLabels((k) => DICT.en[k])

function Apply({ email, done }) {
  const [f, setF] = useState({ kind: 'agent', name: '', contact_name: '', phone: '', city: '', notes: '' }); const [msg, setMsg] = useState('')
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <Card className="mx-auto max-w-lg p-6">
      <h1 className="text-xl font-extrabold">Tell us about your business</h1><p className="mt-1 text-sm text-ink-soft">Signed in as {email}. We review applications and usually approve the same day.</p>
      <form className="mt-5 grid gap-3" onSubmit={async (e) => { e.preventDefault(); const { error } = await supabase().rpc('apply_partner', { p: f }); if (error) setMsg(error.message); else done() }}>
        <div><label className="label">I am a</label><select className="field" value={f.kind} onChange={on('kind')}><option value="agent">Travel or tour agent</option><option value="driver">Driver or chauffeur</option><option value="hotel">Hotel, residence or concierge</option><option value="company">Company</option><option value="school">School or university</option><option value="other">Something else</option></select></div>
        <div><label className="label">Business name, or your full name</label><input className="field" required value={f.name} onChange={on('name')} /></div>
        <div className="grid gap-3 sm:grid-cols-2"><div><label className="label">Contact person</label><input className="field" value={f.contact_name} onChange={on('contact_name')} /></div><div><label className="label">WhatsApp number</label><input className="field" required type="tel" value={f.phone} onChange={on('phone')} /></div></div>
        <div><label className="label">City</label><input className="field" value={f.city} onChange={on('city')} /></div>
        <div><label className="label">How will you sell our tickets?</label><textarea className="field" rows={3} value={f.notes} onChange={on('notes')} /></div>
        {msg ? <p className="text-sm font-medium text-alert" role="alert">{msg}</p> : null}
        <button className="btn btn-sun">Send application</button>
      </form>
    </Card>
  )
}

function Rates({ whatsapp }) {
  const [rows, setRows] = useState(null); const [q, setQ] = useState(''); const [book, setBook] = useState(null)
  useEffect(() => { supabase().rpc('agent_rates').then(({ data }) => setRows(data || [])) }, [])
  const exps = useMemo(() => { const m = {}; for (const r of rows || []) { const e = (m[r.experience_id] ||= { id: r.experience_id, name: r.experience, slug: r.slug, options: {} }); const o = (e.options[r.option_id] ||= { id: r.option_id, name: { en: r.option }, price_periods: [], rows: [] }); o.price_periods.push({ id: `${r.option_id}-${r.starts_on}`, starts_on: r.starts_on, ends_on: r.ends_on, sell_adult: r.net_adult, sell_child: r.net_child, sell_trip: r.net_trip }); o.rows.push(r) } return Object.values(m) }, [rows])
  const shown = exps.filter((e) => !q || e.name.toLowerCase().includes(q.toLowerCase()))
  if (book) return (
    <div className="mx-auto max-w-lg"><Btn className="mb-4" onClick={() => setBook(null)}>Back to rates</Btn>
      <h2 className="mb-3 text-xl font-extrabold">{book.name}</h2><p className="mb-4 text-sm text-ink-soft">Prices shown are your net rates. Enter your guest's details; we confirm with you on WhatsApp.</p>
      <BookingPanel exp={book} options={Object.values(book.options)} L={L} locale="en" whatsapp={whatsapp} asAgent /></div>
  )
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-extrabold">Your net rates</h2><input className="field !w-64 !py-2 text-sm" placeholder="Search an attraction" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {rows == null ? <p className="text-ink-soft">Loading…</p> : null}
      <div className="grid gap-4">
        {shown.map((e) => (
          <Card key={e.id} className="overflow-x-auto">
            <div className="flex items-center justify-between gap-3 p-4"><h3 className="font-bold">{e.name}</h3><Btn kind="sun" onClick={() => setBook(e)}>Book for a guest</Btn></div>
            <table className="w-full min-w-[640px] text-sm"><thead className="bg-mist"><tr>{['Ticket', 'Dates', 'Public price', 'Your price', 'You keep'].map((h) => <th key={h} className="px-4 py-2 text-start font-semibold">{h}</th>)}</tr></thead>
              <tbody>{Object.values(e.options).flatMap((o) => o.rows.map((r, i) => { const pub = r.sell_adult ?? r.sell_trip; const net = r.net_adult ?? r.net_trip; return (
                <tr key={`${o.id}-${i}`} className="border-t border-line"><td className="px-4 py-2">{r.option}</td><td className="px-4 py-2 whitespace-nowrap text-ink-soft">{r.starts_on} to {r.ends_on}</td><td className="px-4 py-2 tabular-nums">{aed(pub)}</td><td className="px-4 py-2 font-bold tabular-nums">{aed(net)}</td><td className="px-4 py-2 tabular-nums text-teal-deep">{aed(Math.round((pub - net) * 100) / 100)}</td></tr>) }))}</tbody></table>
          </Card>
        ))}
      </div>
    </div>
  )
}

function Mine() {
  const [rows, setRows] = useState(null)
  useEffect(() => { supabase().from('bookings').select('id,ref,status,customer_name,visit_date,total_due,payment_link,created_at,booking_items(title,option_title,adults,children,units)').order('created_at', { ascending: false }).limit(300).then(({ data }) => setRows(data || [])) }, [])
  return (
    <div><h2 className="mb-3 text-xl font-extrabold">Your bookings</h2>
      <Card className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-mist"><tr>{['Reference', 'Status', 'Guest', 'Tickets', 'Visit date', 'Total', ''].map((h) => <th key={h} className="px-3 py-2.5 text-start font-semibold">{h}</th>)}</tr></thead>
        <tbody>{rows == null ? <tr><td colSpan={7} className="px-3 py-6 text-ink-soft">Loading…</td></tr> : null}{rows && !rows.length ? <tr><td colSpan={7} className="px-3 py-6 text-ink-soft">No bookings yet. Open Net rates and book for your first guest.</td></tr> : null}
          {(rows || []).map((r) => <tr key={r.id} className="border-t border-line"><td className="px-3 py-2.5 font-bold">{r.ref}</td><td className="px-3 py-2.5"><Badge tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge></td><td className="px-3 py-2.5">{r.customer_name}</td><td className="px-3 py-2.5">{r.booking_items.map((i) => `${i.title} x${i.adults + i.children + i.units}`).join(', ')}</td><td className="px-3 py-2.5">{r.visit_date}</td><td className="px-3 py-2.5 font-semibold tabular-nums">{aed(r.total_due)}</td><td className="px-3 py-2.5">{r.status === 'confirmed' && r.payment_link ? <a className="font-semibold text-teal-deep underline" href={r.payment_link} target="_blank" rel="noopener">Pay</a> : null}</td></tr>)}</tbody></table></Card></div>
  )
}

export default function Partner({ whatsapp }) {
  const { loading, session, access, reload } = useSession(); const [tab, setTab] = useState('rates')
  if (loading) return <p className="p-8 text-ink-soft">Loading…</p>
  if (!session) return <SignIn title="Partner sign in" note="For drivers, agents, hotels and other resellers. New here? Create an account, then tell us about your business." redirect="/partner" />
  const p = access?.partner
  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-extrabold"><img src="/mascot/head.webp" alt="" className="h-9 w-9" />Yondo partner portal</span>
        <div className="flex items-center gap-3 text-sm"><span className="text-ink-soft">{p?.name || access?.email}</span><Btn onClick={() => supabase().auth.signOut()}>Sign out</Btn></div>
      </header>
      <NewPassword />
      {!p ? <Apply email={access?.email} done={reload} /> : p.status !== 'approved' ? (
        <Card className="mx-auto max-w-lg p-6 text-center"><img src="/mascot/welcome.webp" alt="" className="mx-auto h-32 w-auto" /><h1 className="mt-4 text-xl font-extrabold">{p.status === 'pending' ? 'Application received' : 'Account paused'}</h1>
          <p className="mt-2 text-ink-soft">{p.status === 'pending' ? 'We are reviewing your details. You will see net rates here as soon as you are approved.' : 'Message us on WhatsApp to reactivate your account.'}</p><Btn className="mt-4" onClick={reload}>Check again</Btn></Card>
      ) : (
        <>
          <div className="mb-5 flex gap-2">{[['rates', 'Net rates'], ['mine', 'Your bookings']].map(([k, label]) => <button key={k} onClick={() => setTab(k)} className={cx('rounded-full border-[1.5px] px-4 py-1.5 text-sm font-semibold', tab === k ? 'border-ink bg-ink text-white' : 'border-line bg-paper')}>{label}</button>)}</div>
          {tab === 'rates' ? <Rates whatsapp={whatsapp} /> : <Mine />}
        </>
      )}
    </div>
  )
}
