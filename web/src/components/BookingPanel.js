'use client'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/browser'
import { aed, periodFor, today, waLink, localePath, offPct } from '@/lib/format'

function Stepper({ value, onChange, label, max = 99 }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] text-ink-soft min-w-14">{label}</span>
      <div className="flex items-center rounded-lg border-[1.5px] border-line bg-paper">
        <button type="button" aria-label={`- ${label}`} onClick={() => onChange(Math.max(0, value - 1))} disabled={value === 0} className="h-10 w-10 text-lg disabled:opacity-30">−</button>
        <span className="w-7 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
        <button type="button" aria-label={`+ ${label}`} onClick={() => onChange(Math.min(max, value + 1))} className="h-10 w-10 text-lg">+</button>
      </div>
    </div>
  )
}
const remember = { get() { try { return JSON.parse(localStorage.getItem('yx-contact') || '{}') } catch { return {} } }, set(v) { try { localStorage.setItem('yx-contact', JSON.stringify(v)) } catch {} } }

// Two short steps: pick tickets, then name and WhatsApp number. Everything else is optional.
export default function BookingPanel({ exp, options, L, locale, whatsapp, partnerPage, presetCoupon, asAgent, compact }) {
  const tomorrow = useMemo(() => new Date(Date.now() + 28 * 3600 * 1000).toISOString().slice(0, 10), [])
  const [date, setDate] = useState(tomorrow)
  const [qty, setQty] = useState({})
  const [open, setOpen] = useState(() => (compact ? {} : Object.fromEntries(options.map((o) => [o.id, true]))))
  const [step, setStep] = useState(1)
  const [more, setMore] = useState(!!presetCoupon)
  const [form, setForm] = useState({ name: '', phone: '', email: '', pickup_from: '', notes: '' })
  const [coupon, setCoupon] = useState(presetCoupon || '')
  const [couponInfo, setCouponInfo] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  useEffect(() => { if (!asAgent) { const c = remember.get(); if (c.name || c.phone) setForm((f) => ({ ...f, name: c.name || '', phone: c.phone || '', email: c.email || '' })) } }, [asAgent])

  const rows = options.map((o) => ({ o, p: periodFor(o, date), q: qty[o.id] || { a: 0, c: 0, u: 0 } })).filter((r) => r.p)
  const set = (id, k, v) => setQty((s) => ({ ...s, [id]: { a: 0, c: 0, u: 0, ...(s[id] || {}), [k]: v } }))
  const lineTotal = ({ p, q }) => !p ? 0 : (Number(p.sell_adult) || 0) * q.a + (Number(p.sell_child ?? p.sell_adult) || 0) * q.c + (p.sell_trip != null ? Number(p.sell_trip) * (q.u || (p.sell_adult != null && q.a + q.c > 0 ? 1 : 0)) : 0)
  const chosen = rows.filter((r) => r.p && r.q.a + r.q.c + r.q.u > 0)
  const subtotal = chosen.reduce((s, r) => s + lineTotal(r), 0)
  const discount = couponInfo?.valid ? (couponInfo.discount_type === 'percent' ? Math.round(subtotal * couponInfo.discount_value) / 100 : couponInfo.discount_type === 'amount' ? Math.min(couponInfo.discount_value, subtotal) : 0) : 0
  const total = subtotal - discount

  async function applyCoupon() {
    if (!coupon.trim()) return setCouponInfo(null)
    const { data } = await supabase().rpc('check_coupon', { p_code: coupon })
    setCouponInfo(data || { valid: false })
  }
  async function submit(e) {
    e.preventDefault(); setError('')
    if (!chosen.length) { setStep(1); return setError(L.choose) }
    setBusy(true)
    const { data, error: err } = await supabase().rpc('request_booking', { p: {
      ...form, locale, visit_date: date, coupon: couponInfo?.valid ? coupon : '', partner_page: partnerPage || '', as_agent: !!asAgent,
      items: chosen.map((r) => ({ option_id: r.o.id, adults: r.q.a, children: r.q.c, units: r.q.u })),
    } })
    setBusy(false)
    if (err) return setError(err.message?.length < 160 ? err.message : L.error)
    if (!asAgent) remember.set({ name: form.name, phone: form.phone, email: form.email })
    setDone(data)
  }

  if (done) return (
    <div className="stub p-6" role="status">
      <img src="/mascot/phone-thumbs.webp" alt="" width="96" height="120" className="h-28 w-auto mb-3" />
      <h3 className="text-xl font-extrabold">{L.sent_title}</h3>
      <p className="mt-2 text-ink-soft leading-relaxed">{L.sent_text}</p>
      <div className="stub-tear my-5 -mx-6" />
      <p className="text-[13px] text-ink-soft">{L.ref}</p>
      <p className="text-3xl font-extrabold tracking-wider tabular-nums" dir="ltr">{done.ref}</p>
      <p className="mt-1 font-semibold">{L.total}: {aed(done.total)}</p>
      <div className="mt-5 flex flex-col gap-2">
        <a className="btn btn-primary" rel="noopener" href={waLink(whatsapp, `Hi Yondo, I just requested booking ${done.ref} for ${exp.name}.`)}>{L.wa_confirm}</a>
        <a className="btn btn-line" href={localePath(locale, `/track?ref=${done.ref}`)}>{L.track_link}</a>
      </div>
    </div>
  )

  if (step === 2) return (
    <form onSubmit={submit} className="stub" noValidate>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-extrabold">{L.your_details}</h2>
          <button type="button" className="text-sm font-semibold text-teal-deep underline underline-offset-2" onClick={() => setStep(1)}>{L.change}</button>
        </div>
        <ul className="mt-3 space-y-1.5 text-[15px]">
          {chosen.map((r) => <li key={r.o.id} className="flex justify-between gap-3"><span>{r.o.name[locale] || r.o.name.en} <span className="text-ink-soft tabular-nums">x{r.q.a + r.q.c + (r.p.sell_adult == null ? r.q.u : 0)}</span></span><span className="font-semibold tabular-nums whitespace-nowrap">{aed(lineTotal(r))}</span></li>)}
        </ul>
        <p className="mt-2 text-[13px] text-ink-soft" dir="ltr">{date}</p>
      </div>
      <div className="stub-tear" />
      <div className="p-5">
        <div className="flex items-baseline justify-between"><span className="font-semibold">{L.total}</span><span className="text-3xl font-extrabold tabular-nums">{aed(total)}</span></div>
        {discount > 0 ? <p className="text-end text-[13px] text-teal-deep">− {aed(discount)}</p> : null}
        <div className="mt-4 grid gap-3">
          <div><label className="label" htmlFor="b-name">{L.name}</label><input id="b-name" className="field" required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label" htmlFor="b-phone">{L.phone}</label><input id="b-phone" className="field" required type="tel" inputMode="tel" autoComplete="tel" placeholder="+971 5x xxx xxxx" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          {!more ? <button type="button" className="justify-self-start text-sm font-semibold text-teal-deep underline underline-offset-2" onClick={() => setMore(true)}>{L.more}</button> : (
            <>
              <div><label className="label" htmlFor="b-email">{L.email}</label><input id="b-email" className="field" type="email" autoComplete="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div><label className="label" htmlFor="b-pickup">{L.pickup}</label><input id="b-pickup" className="field" value={form.pickup_from} onChange={(e) => setForm({ ...form, pickup_from: e.target.value })} /></div>
              <div><label className="label" htmlFor="b-notes">{L.notes}</label><textarea id="b-notes" rows={2} className="field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
              {!asAgent ? (
                <div><div className="flex gap-2 items-end"><div className="flex-1"><label className="label" htmlFor="coupon">{L.coupon}</label>
                  <input id="coupon" className="field uppercase" value={coupon} onChange={(e) => { setCoupon(e.target.value); setCouponInfo(null) }} autoComplete="off" /></div>
                  <button type="button" className="btn btn-line" onClick={applyCoupon}>{L.apply}</button></div>
                  {couponInfo ? <p className={`mt-1.5 text-[13px] ${couponInfo.valid ? 'text-teal-deep' : 'text-alert'}`} role="status">{couponInfo.valid ? L.coupon_ok : L.coupon_bad}</p> : null}</div>
              ) : null}
            </>
          )}
        </div>
        {error ? <p className="mt-3 text-sm font-medium text-alert" role="alert">{error}</p> : null}
        <button className="btn btn-sun w-full mt-4 text-[17px] !py-3.5" disabled={busy}>{busy ? L.requesting : L.request}</button>
        <p className="mt-2.5 text-center text-[13px] text-ink-soft">{L.no_charge}</p>
      </div>
    </form>
  )

  return (
    <div className="stub">
      <div className="p-5">
        <h2 className="text-xl font-extrabold">{L.choose}</h2>
        <label className="label mt-4" htmlFor="visit-date">{L.date}</label>
        <input id="visit-date" type="date" className="field" value={date} min={today()} onChange={(e) => setDate(e.target.value || tomorrow)} required />
        {!rows.length ? <p className="mt-3 text-sm text-alert" role="status">{L.no_price_date}</p> : null}
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {rows.map(({ o, p, q }) => {
            const on = q.a + q.c + q.u > 0
            return (
              <li key={o.id} className={`py-3.5 ${on ? '-mx-5 bg-mist px-5' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold leading-snug text-[15px]">{o.name[locale] || o.name.en}{o.is_addon ? <span className="ms-2 align-middle rounded bg-sun px-1.5 py-0.5 text-[11px] font-semibold">{L.addon}</span> : null}</p>
                  {p ? <p className="text-end shrink-0 leading-tight">{offPct(p.sell_adult ?? p.sell_trip, p.list_adult ?? p.list_trip) ? <><span className="rounded bg-sun px-1.5 py-0.5 text-[11px] font-extrabold">−{offPct(p.sell_adult ?? p.sell_trip, p.list_adult ?? p.list_trip)}%</span> <s className="text-[13px] text-ink-soft tabular-nums">{aed(p.list_adult ?? p.list_trip)}</s><br /></> : null}<span className="font-bold tabular-nums">{aed(p.sell_adult ?? p.sell_trip)}</span></p> : null}
                </div>
                {!p ? <p className="mt-1 text-[13px] text-alert">{L.no_price_date}</p> : !(open[o.id] || on) ? (
                  <button type="button" className="mt-2 text-sm font-semibold text-teal-deep underline underline-offset-2" onClick={() => { setOpen((x) => ({ ...x, [o.id]: true })); set(o.id, p.sell_adult != null ? 'a' : 'u', 1) }}>{L.select}</button>
                ) : (
                  <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
                    {p.sell_adult != null ? <Stepper label={p.sell_child != null ? L.adults : L.people} value={q.a} onChange={(v) => set(o.id, 'a', v)} /> : null}
                    {p.sell_adult != null && p.sell_child != null ? <div className="flex items-center gap-2"><Stepper label={L.children} value={q.c} onChange={(v) => set(o.id, 'c', v)} /><span className="text-[13px] text-ink-soft tabular-nums">{offPct(p.sell_child, p.list_child) ? <s>{aed(p.list_child)}</s> : null} {aed(p.sell_child)}</span></div> : null}
                    {p.sell_adult == null && p.sell_trip != null ? <Stepper label={L.units} value={q.u} onChange={(v) => set(o.id, 'u', v)} max={20} /> : null}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="stub-tear" />
      <div className="p-5">
        <div className="flex items-baseline justify-between"><span className="font-semibold">{L.total}</span><span className="text-3xl font-extrabold tabular-nums" aria-live="polite">{aed(total)}</span></div>
        {error ? <p className="mt-3 text-sm font-medium text-alert" role="alert">{error}</p> : null}
        <button type="button" className="btn btn-sun w-full mt-4 text-[17px] !py-3.5" onClick={() => { if (!chosen.length) return setError(L.pick_first); setError(''); setStep(2); document.getElementById('book')?.scrollIntoView({ block: 'start' }) }}>{L.continue}</button>
        <p className="mt-2.5 text-center text-[13px] text-ink-soft">{L.no_charge}</p>
        {L.points ? <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-[13.5px]">{L.points.map((x) => <li key={x} className="flex items-center gap-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 text-teal" aria-hidden="true"><path d="M9.5 16.2l-4-4-1.400 1.400 5.400 5.400 10.400-10.400-1.400-1.400z" /></svg>{x}</li>)}</ul> : null}
      </div>
    </div>
  )
}
