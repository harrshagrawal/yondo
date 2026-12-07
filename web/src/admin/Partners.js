'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/browser'
import { waLink } from '@/lib/format'
import Crud from './Crud'
import { Btn, Card, Badge } from './ui'

export default function Partners({ cfg }) {
  const [pending, setPending] = useState(null); const [share, setShare] = useState({}); const [msg, setMsg] = useState(''); const [tick, setTick] = useState(0)
  const load = useCallback(async () => { const { data, error } = await supabase().from('partners').select('*').eq('status', 'pending').order('created_at'); if (error) setMsg(error.message); setPending(data || []) }, [])
  useEffect(() => { load() }, [load])
  async function decide(p, status) {
    if (status === 'suspended' && !window.confirm(`Decline ${p.name}? They will not see net rates.`)) return
    const { error } = await supabase().from('partners').update({ status, margin_share_pct: Number(share[p.id] ?? p.margin_share_pct) }).eq('id', p.id)
    setMsg(error?.message || (status === 'approved' ? `${p.name} approved. They can now see net rates and book in the partner portal.` : `${p.name} declined.`)); load(); setTick((t) => t + 1)
  }
  return (
    <div className="grid gap-7">
      <div>
        <h2 className="mb-1 text-xl font-extrabold">Waiting for approval <span className="text-sm font-medium text-ink-soft">{pending?.length ?? ''}</span></h2>
        <p className="mb-3 text-sm text-ink-soft">Drivers, agents and hotels apply at yondo.global/partner. Approve them here to give them net rates. The margin share is the part of your margin the partner keeps on each ticket.</p>
        {msg ? <p className="mb-3 text-sm font-medium text-teal-deep" role="status">{msg}</p> : null}
        {pending && !pending.length ? <Card className="p-5 text-sm text-ink-soft">No applications are waiting. New ones appear here as soon as someone applies, and on the Overview page.</Card> : null}
        <div className="grid gap-3">
          {(pending || []).map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0"><p className="font-bold">{p.name} <Badge tone="sun">{p.kind}</Badge></p>
                  <p className="mt-1 text-sm text-ink-soft">{[p.contact_name, p.phone, p.email, p.city].filter(Boolean).join(', ')}</p>
                  {p.notes ? <p className="mt-2 text-sm">{p.notes}</p> : null}
                  <p className="mt-1 text-xs text-ink-soft">Applied {String(p.created_at).slice(0, 10)}</p></div>
                <div className="flex flex-wrap items-end gap-2">
                  <div><label className="label !text-xs">Margin share %</label><input className="field !w-24 !py-2 text-sm" type="number" min="0" max="100" value={share[p.id] ?? p.margin_share_pct} onChange={(e) => setShare({ ...share, [p.id]: e.target.value })} /></div>
                  <Btn kind="sun" onClick={() => decide(p, 'approved')}>Approve</Btn><Btn kind="danger" onClick={() => decide(p, 'suspended')}>Decline</Btn>
                  {p.phone ? <a className="btn btn-line !py-2 !px-3.5 text-sm" href={waLink(p.phone, `Hi ${p.contact_name || p.name}, this is Yondo Experiences about your partner application.`)} target="_blank" rel="noopener">WhatsApp</a> : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
      <Crud key={tick} cfg={{ ...cfg, title: 'All partners' }} />
    </div>
  )
}
