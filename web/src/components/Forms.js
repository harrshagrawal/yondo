'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/browser'
import { aed } from '@/lib/format'

export function QuoteForm({ L, kinds, locale, defaultKind = 'group', partnerPage }) {
  const [f, setF] = useState({ kind: defaultKind, name: '', company: '', phone: '', email: '', pax: '', wanted_date: '', details: '' })
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [done, setDone] = useState(null)
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('')
    const { data, error: err } = await supabase().rpc('request_quote', { p: { ...f, locale, partner_page: partnerPage || '' } })
    setBusy(false)
    if (err) return setError(err.message?.length < 160 ? err.message : L.error)
    setDone(data)
  }
  if (done) return <div className="stub p-6" role="status"><h3 className="text-xl font-extrabold">{L.sent}</h3><p className="mt-3 text-[13px] text-ink-soft">{L.ref}</p><p className="text-2xl font-extrabold tracking-wider">{done.ref}</p></div>
  return (
    <form onSubmit={submit} className="stub p-5 grid gap-3">
      <h2 className="text-xl font-extrabold">{L.title}</h2>
      <div><label className="label" htmlFor="q-kind">{L.kind}</label>
        <select id="q-kind" className="field" value={f.kind} onChange={on('kind')}>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="q-name">{L.name}</label><input id="q-name" className="field" required autoComplete="name" value={f.name} onChange={on('name')} /></div>
        <div><label className="label" htmlFor="q-phone">{L.phone}</label><input id="q-phone" className="field" required type="tel" dir="ltr" autoComplete="tel" value={f.phone} onChange={on('phone')} /></div>
      </div>
      <div><label className="label" htmlFor="q-company">{L.company}</label><input id="q-company" className="field" value={f.company} onChange={on('company')} /></div>
      <div className="grid gap-3 grid-cols-2">
        <div><label className="label" htmlFor="q-pax">{L.pax}</label><input id="q-pax" className="field" type="number" min="1" inputMode="numeric" value={f.pax} onChange={on('pax')} /></div>
        <div><label className="label" htmlFor="q-date">{L.date}</label><input id="q-date" className="field" type="date" value={f.wanted_date} onChange={on('wanted_date')} /></div>
      </div>
      <div><label className="label" htmlFor="q-details">{L.details}</label><textarea id="q-details" rows={4} className="field" value={f.details} onChange={on('details')} /></div>
      {error ? <p className="text-sm font-medium text-alert" role="alert">{error}</p> : null}
      <button className="btn btn-sun text-[17px] !py-3.5" disabled={busy}>{L.send}</button>
    </form>
  )
}

export function TrackForm({ L, statuses }) {
  const [ref, setRef] = useState(''); const [phone, setPhone] = useState(''); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false)
  useEffect(() => { const r = new URLSearchParams(window.location.search).get('ref'); if (r) setRef(r) }, [])
  async function submit(e) {
    e.preventDefault(); setBusy(true)
    const { data } = await supabase().rpc('track_booking', { p_ref: ref, p_phone: phone })
    setBusy(false); setRes(data || { found: false })
  }
  return (
    <div className="grid gap-6">
      <form onSubmit={submit} className="stub p-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div><label className="label" htmlFor="t-ref">{L.ref}</label><input id="t-ref" className="field uppercase" dir="ltr" required placeholder="YX-ABC123" value={ref} onChange={(e) => setRef(e.target.value)} /></div>
        <div><label className="label" htmlFor="t-phone">{L.phone4}</label><input id="t-phone" className="field" dir="ltr" required inputMode="numeric" maxLength={4} pattern="[0-9]{4}" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <button className="btn btn-primary" disabled={busy}>{L.btn}</button>
      </form>
      {res && !res.found ? <p className="font-medium text-alert" role="alert">{L.notfound}</p> : null}
      {res?.found ? (
        <div className="stub" role="status">
          <div className="p-5"><p className="text-[13px] text-ink-soft">{L.ref}</p><p className="text-2xl font-extrabold tracking-wider">{res.ref}</p>
            <p className="mt-3 inline-block rounded-md bg-mist px-3 py-1.5 font-semibold text-teal-deep">{statuses[res.status] || res.status}</p></div>
          <div className="stub-tear" />
          <div className="p-5">
            <ul className="space-y-2">{res.items.map((i, k) => <li key={k} className="flex justify-between gap-4"><span>{i.title}<span className="block text-[13px] text-ink-soft">{i.option}</span></span><span className="font-semibold tabular-nums">{aed(i.total)}</span></li>)}</ul>
            <p className="mt-4 flex justify-between border-t border-line pt-3 font-extrabold text-lg"><span>{L.total}</span><span>{aed(res.total_due)}</span></p>
            {res.payment_link ? <a className="btn btn-sun w-full mt-4" href={res.payment_link} rel="noopener">{L.pay}</a> : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
