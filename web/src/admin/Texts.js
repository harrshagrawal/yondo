'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/browser'
import { DICT } from '@/lib/dict'
import { LOCALES } from '@/lib/config'
import { Btn, Card } from './ui'

// Every sentence on the public site. Leave a box empty to keep the built-in wording.
export function Texts() {
  const [over, setOver] = useState({}); const [q, setQ] = useState(''); const [open, setOpen] = useState(null); const [draft, setDraft] = useState({}); const [msg, setMsg] = useState('')
  const load = async () => { const { data } = await supabase().from('site_content').select('key,value'); setOver(Object.fromEntries((data || []).map((r) => [r.key, r.value]))) }
  useEffect(() => { load() }, [])
  const keys = Object.keys(DICT.en).filter((k) => !q || `${k} ${DICT.en[k]} ${over[k]?.en || ''}`.toLowerCase().includes(q.toLowerCase()))
  async function save(k) {
    const value = Object.fromEntries(Object.entries(draft).filter(([, v]) => v && v.trim()))
    const res = Object.keys(value).length ? await supabase().from('site_content').upsert({ key: k, grp: k.split('.')[0], value }) : await supabase().from('site_content').delete().eq('key', k)
    setMsg(res.error?.message || 'Saved. The website updates within a minute.'); setOpen(null); load()
  }
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-extrabold">Website texts <span className="text-sm font-medium text-ink-soft">{keys.length}</span></h2>
        <input className="field !w-72 !py-2 text-sm" placeholder="Search any wording on the site" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {msg ? <p className="mb-2 text-sm font-medium text-teal-deep">{msg}</p> : null}
      <Card className="divide-y divide-line">
        {keys.map((k) => (
          <div key={k} className="p-3.5">
            {open === k ? (
              <div className="grid gap-2">
                <p className="text-xs text-ink-soft">{k}</p>
                {LOCALES.map((l) => <div key={l}><label className="label !text-xs uppercase">{l}</label><textarea className="field text-sm" rows={2} dir={l === 'ar' ? 'rtl' : 'ltr'} placeholder={DICT[l][k] || DICT.en[k]} value={draft[l] || ''} onChange={(e) => setDraft({ ...draft, [l]: e.target.value })} /></div>)}
                <div className="flex gap-2"><Btn kind="primary" onClick={() => save(k)}>Save</Btn><Btn onClick={() => setOpen(null)}>Cancel</Btn></div>
              </div>
            ) : (
              <button type="button" className="block w-full text-start" onClick={() => { setOpen(k); setDraft(over[k] || {}) }}>
                <span className="text-sm">{over[k]?.en || DICT.en[k]}</span>
                <span className="block text-xs text-ink-soft">{k}{over[k] ? ' (edited)' : ''}</span>
              </button>
            )}
          </div>
        ))}
      </Card>
    </div>
  )
}

const LABELS = { brand: 'Brand', contact: 'Contact details', reviews: 'Reviews', seo: 'Search engine defaults', pricing: 'Pricing rules', telegram: 'Telegram alerts' }
const HELP = { pricing: 'fee_pct is the payment and banking fee in percent. profit_floor is the minimum profit in AED for a price to be sold.', telegram: 'Create a bot with @BotFather, paste its token and the chat id that should receive alerts, then set enabled to true.' }
export function Settings({ table }) {
  const [rows, setRows] = useState([]); const [msg, setMsg] = useState('')
  const load = async () => { const { data, error } = await supabase().from(table).select('key,value').order('key'); if (error) setMsg(error.message); setRows(data || []) }
  useEffect(() => { load() }, [table]) // eslint-disable-line
  const put = (key, k, v) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, value: { ...r.value, [k]: v } } : r)))
  async function save(r) { const { error } = await supabase().from(table).update({ value: r.value }).eq('key', r.key); setMsg(error?.message || `${LABELS[r.key] || r.key} saved`) }
  return (
    <div className="grid gap-5">
      <h2 className="text-xl font-extrabold">{table === 'site_settings' ? 'Site settings' : 'Private settings'}</h2>
      {msg ? <p className="text-sm font-medium text-teal-deep" role="status">{msg}</p> : null}
      {rows.map((r) => (
        <Card key={r.key} className="p-5">
          <h3 className="font-bold">{LABELS[r.key] || r.key}</h3>{HELP[r.key] ? <p className="mt-1 text-sm text-ink-soft">{HELP[r.key]}</p> : null}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {Object.entries(r.value).map(([k, v]) => (
              <div key={k}><label className="label !text-[13px]">{k.replace(/_/g, ' ')}</label>
                {typeof v === 'boolean' ? <input type="checkbox" className="h-5 w-5 accent-[#0a7f86]" checked={v} onChange={(e) => put(r.key, k, e.target.checked)} />
                  : <input className="field text-sm" type={typeof v === 'number' ? 'number' : k.includes('token') ? 'password' : 'text'} value={v ?? ''} onChange={(e) => put(r.key, k, typeof v === 'number' ? Number(e.target.value) : e.target.value)} />}</div>
            ))}
          </div>
          <Btn kind="primary" className="mt-4" onClick={() => save(r)}>Save</Btn>
        </Card>
      ))}
    </div>
  )
}
