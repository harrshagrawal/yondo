'use client'
import { useEffect, useMemo, useState } from 'react'
import { img, srcSet } from '@/lib/img'
import { aed } from '@/lib/format'

export default function Catalogue({ items, cats, emirates, L, base }) {
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [em, setEm] = useState('')
  useEffect(() => { const p = new URLSearchParams(window.location.search); setQ(p.get('q') || ''); setCat(p.get('type') || '') }, [])
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter((e) => (!cat || e.cat === cat) && (!em || e.emirate === em) && (!s || e.search.includes(s)))
  }, [items, q, cat, em])
  const Chip = ({ on, children, ...p }) => <button type="button" {...p} aria-pressed={on} className={`rounded-full border-[1.5px] px-3.5 py-1.5 text-sm font-medium ${on ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{children}</button>
  return (
    <div>
      <div className="grid gap-4">
        <input type="search" className="field max-w-xl" placeholder={L.search} aria-label={L.search} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <Chip on={!cat} onClick={() => setCat('')}>{L.all}</Chip>
          {cats.map((c) => <Chip key={c.slug} on={cat === c.slug} onClick={() => setCat(c.slug)}>{c.name}</Chip>)}
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip on={!em} onClick={() => setEm('')}>{L.all}</Chip>
          {emirates.map((x) => <Chip key={x} on={em === x} onClick={() => setEm(x)}>{x}</Chip>)}
        </div>
      </div>
      {shown.length === 0 ? <p className="mt-10 text-ink-soft">{L.empty}</p> : null}
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((e) => (
          <li key={e.slug}>
            <a href={`${base}/experiences/${e.slug}`} className="stub group flex h-full flex-col overflow-hidden">
              <div className="relative aspect-[4/3] bg-mist overflow-hidden rounded-t-[12px]">
                {e.off ? <span className="absolute start-3 top-3 z-10 rounded-md bg-sun px-2 py-1 text-[13px] font-extrabold">{L.save.replace('{pct}', e.off)}</span> : null}
                {e.image ? <img src={img(e.image, 640, 480)} srcSet={srcSet(e.image, [320, 480, 640], 0.75)} sizes="(min-width:1024px) 270px, (min-width:640px) 45vw, 92vw" alt={e.alt} loading="lazy" decoding="async" width="640" height="480" className="h-full w-full object-cover" /> : null}
              </div>
              <div className="p-4 pb-3 flex-1"><p className="text-[13px] text-ink-soft">{e.area}</p><h2 className="mt-1 font-bold text-[17px] leading-snug">{e.name}</h2></div>
              <div className="stub-tear" />
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                {e.from != null ? <p className="leading-tight"><span className="text-[13px] text-ink-soft">{L.from} </span>{e.list ? <s className="text-[13px] text-ink-soft tabular-nums">{aed(e.list)}</s> : null} <span className="font-extrabold text-lg">{aed(e.from)}</span></p> : <p className="font-semibold text-sm">{L.on_request}</p>}
                <span className="text-sm font-semibold text-teal-deep group-hover:underline">{L.view}</span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
