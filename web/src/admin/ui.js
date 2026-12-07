'use client'
import { useState } from 'react'
import { supabase } from '@/lib/browser'
import { LOCALES } from '@/lib/config'

export const cx = (...a) => a.filter(Boolean).join(' ')
export const Btn = ({ kind = 'line', className, ...p }) => <button type="button" {...p} className={cx('btn !py-2 !px-3.5 text-sm', kind === 'primary' ? 'btn-primary' : kind === 'sun' ? 'btn-sun' : kind === 'danger' ? 'border-[1.5px] border-alert text-alert hover:bg-red-50' : 'btn-line', className)} />
export const Card = ({ className, ...p }) => <div {...p} className={cx('rounded-xl border border-line bg-paper', className)} />
export const Badge = ({ tone = 'mist', children }) => <span className={cx('inline-block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap', { mist: 'bg-mist text-teal-deep', sun: 'bg-sun text-ink', ink: 'bg-ink text-white', red: 'bg-red-100 text-alert', green: 'bg-emerald-100 text-emerald-800' }[tone])}>{children}</span>

async function upload(file) {
  const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]+/g, '-')}`
  const { error } = await supabase().storage.from('media').upload(path, file, { cacheControl: '31536000' })
  if (error) throw error
  return supabase().storage.from('media').getPublicUrl(path).data.publicUrl
}

function I18n({ value, onChange, area, list }) {
  const [l, setL] = useState('en')
  const v = value || {}
  const cur = list ? (v[l] || []).join('\n') : v[l] || ''
  const put = (x) => onChange({ ...v, [l]: list ? x.split('\n').map((s) => s.trim()).filter(Boolean) : x })
  return (
    <div>
      <div className="mb-1 flex gap-1">{LOCALES.map((x) => <button type="button" key={x} onClick={() => setL(x)} className={cx('rounded px-2 py-0.5 text-xs font-semibold uppercase', x === l ? 'bg-ink text-white' : 'bg-mist', (list ? v[x]?.length : v[x]) ? '' : 'opacity-50')}>{x}</button>)}</div>
      {area || list ? <textarea className="field text-sm" rows={list ? 5 : area === true ? 4 : area} dir={l === 'ar' ? 'rtl' : 'ltr'} value={cur} onChange={(e) => put(e.target.value)} />
        : <input className="field text-sm" dir={l === 'ar' ? 'rtl' : 'ltr'} value={cur} onChange={(e) => put(e.target.value)} />}
      {list ? <p className="mt-1 text-xs text-ink-soft">One item per line.</p> : null}
    </div>
  )
}

// One form control per field type. Every table screen in the panel is built from these.
export function Field({ f, value, onChange }) {
  const [busy, setBusy] = useState(false)
  const t = f.type || 'text'
  let control
  if (t === 'i18n') control = <I18n value={value} onChange={onChange} />
  else if (t === 'i18narea') control = <I18n value={value} onChange={onChange} area={f.rows || true} />
  else if (t === 'i18nlist') control = <I18n value={value} onChange={onChange} list />
  else if (t === 'textarea') control = <textarea className="field text-sm" rows={f.rows || 3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  else if (t === 'number') control = <input className="field text-sm" type="number" step="any" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />
  else if (t === 'date') control = <input className="field text-sm" type="date" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} />
  else if (t === 'bool') control = <label className="flex items-center gap-2 py-2"><input type="checkbox" className="h-5 w-5 accent-[#0a7f86]" checked={!!value} onChange={(e) => onChange(e.target.checked)} /><span className="text-sm">{f.hint || 'Yes'}</span></label>
  else if (t === 'select') control = <select className="field text-sm" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : e.target.value)}>{f.nullable ? <option value="">None</option> : null}{f.options.map((o) => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>)}</select>
  else if (t === 'tags') control = <input className="field text-sm" value={(value || []).join(', ')} onChange={(e) => onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} placeholder="Comma separated" />
  else if (t === 'json') control = <JsonField value={value} onChange={onChange} />
  else if (t === 'image') control = (
    <div className="flex items-center gap-3">
      {value ? <img src={value.includes('unsplash') ? `${value.split('?')[0]}?w=160&h=120&fit=crop` : value} alt="" className="h-16 w-20 rounded-md object-cover" /> : null}
      <div className="flex-1"><input className="field text-sm" value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Image address, or upload" />
        <label className="mt-1 inline-block cursor-pointer text-xs font-semibold text-teal-deep underline">{busy ? 'Uploading…' : 'Upload a photo'}
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setBusy(true); try { onChange(await upload(file)) } catch (err) { alert(err.message) } setBusy(false) }} /></label></div>
    </div>
  )
  else control = <input className="field text-sm" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
  return (<div className={f.wide ? 'sm:col-span-2' : ''}><label className="label !text-[13px]">{f.label}</label>{control}{f.help ? <p className="mt-1 text-xs text-ink-soft">{f.help}</p> : null}</div>)
}

function JsonField({ value, onChange }) {
  const [text, setText] = useState(JSON.stringify(value ?? {}, null, 2)); const [bad, setBad] = useState(false)
  return <textarea className={cx('field font-mono text-xs', bad && '!border-alert')} rows={6} value={text} onChange={(e) => { setText(e.target.value); try { onChange(JSON.parse(e.target.value)); setBad(false) } catch { setBad(true) } }} />
}
